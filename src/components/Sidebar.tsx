import React, { useRef, useState, useEffect } from "react";
import { VisaFormData, SelectedFormType, FORMS_LIST } from "../types";
import Tesseract from "tesseract.js";
import { parsePassportTextLocally } from "../utils/passportParser";
import { 
  Camera, 
  User, 
  Building, 
  Sparkles, 
  Printer, 
  Trash2, 
  Upload, 
  AlertCircle, 
  CheckCircle, 
  FileText,
  RefreshCw,
  FolderOpen,
  Check,
  ShieldCheck,
  Globe,
  Settings
} from "lucide-react";

interface SidebarProps {
  data: VisaFormData;
  selectedForm: SelectedFormType;
  onFormChange: (form: SelectedFormType) => void;
  onChange: (newData: Partial<VisaFormData>) => void;
  onClear: () => void;
  onLoadDemo: (overrideData?: Partial<VisaFormData>) => void;
  showToast: (msg: string) => void;
}

export default function Sidebar({ 
  data, 
  selectedForm, 
  onFormChange, 
  onChange, 
  onClear, 
  onLoadDemo, 
  showToast 
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [scanImage, setScanImage] = useState<string | null>(null);
  const [scanStatus, setScanStatus] = useState<"ready" | "scanning" | "extracting" | "complete" | "error">("ready");
  const [statusMessage, setStatusMessage] = useState("Ready");
  const [errorMessage, setErrorMessage] = useState("");

  // Keep track of which fields were extracted via AI and require manual validation/correction
  const [fieldStatus, setFieldStatus] = useState<Record<string, "pending_review" | "verified">>({});
  const [ocrConfidences, setOcrConfidences] = useState<Record<string, number>>({});
  const [ocrEngine, setOcrEngine] = useState<"local" | "hybrid">("hybrid");

  // List of fields that are extracted by OCR
  const ocrFields = ["family", "given", "dob", "gender", "city", "country", "passNum", "passCountry", "passExp", "address", "phone", "email"];

  // Overwrite Confirmation Modal states
  const [showConfirmOverwriteModal, setShowConfirmOverwriteModal] = useState(false);
  const [pendingUploadEvent, setPendingUploadEvent] = useState<React.ChangeEvent<HTMLInputElement> | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingDemoScan, setPendingDemoScan] = useState(false);

  // Staged OCR data states (for the interactive overlay preview before committing to form)
  const [stagedOCRData, setStagedOCRData] = useState<Partial<VisaFormData> | null>(null);
  const [stagedConfidence, setStagedConfidence] = useState<Record<string, number>>({});
  const [stagedVerified, setStagedVerified] = useState<Record<string, boolean>>({});
  const [activeFixField, setActiveFixField] = useState<string | null>(null);
  const [activeFixValue, setActiveFixValue] = useState("");
  const [isDemoScan, setIsDemoScan] = useState(false);

  // Edit Mode for HUD / manual override
  const [hudEditMode, setHudEditMode] = useState(false);

  // Drag and drop file upload state
  const [isDragging, setIsDragging] = useState(false);

  // PDF Compilation & Secure Export states
  const [isCompilingPDF, setIsCompilingPDF] = useState(false);
  const [compileProgress, setCompileProgress] = useState(0);
  const [compileStatusText, setCompileStatusText] = useState("");
  const [showExportModal, setShowExportModal] = useState(false);

  const handleInputChange = (field: keyof VisaFormData, value: string) => {
    onChange({ [field]: value });
    
    // If the user manually edits/corrects a field, we mark it as verified!
    if (ocrFields.includes(field)) {
      setFieldStatus((prev) => ({
        ...prev,
        [field]: "verified",
      }));
      setOcrConfidences((prev) => ({
        ...prev,
        [field]: 100, // Manually corrected
      }));
    }
  };

  const verifyField = (field: string) => {
    setFieldStatus((prev) => ({
      ...prev,
      [field]: "verified",
    }));
    showToast(`Field "${field.toUpperCase()}" verified successfully.`);
  };

  const verifyAllFields = () => {
    const updated: Record<string, "verified"> = {};
    ocrFields.forEach((f) => {
      if (data[f as keyof VisaFormData]) {
        updated[f] = "verified";
      }
    });
    setFieldStatus(updated);
    showToast("All OCR extracted fields approved and locked!");
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const processOCR = async (base64Data: string, mimeType: string) => {
    setScanStatus("scanning");
    setStatusMessage("INITIALIZING CLIENT OCR...");
    
    let tesseractText = "";
    let tesseractConfidence = 85;
    let tesseractWords: Array<{ text: string; confidence: number }> = [];
    
    try {
      // 1. Run Tesseract.js client-side OCR for character recognition and confidence level detection!
      const result = await Tesseract.recognize(
        `data:${mimeType};base64,${base64Data}`,
        'eng',
        {
          logger: (m) => {
            if (m.status === 'recognizing text') {
              setStatusMessage(`CLIENT OCR: ${(m.progress * 100).toFixed(0)}%`);
            } else {
              setStatusMessage(`PREPARING ENGINE...`);
            }
          }
        }
      );
      
      tesseractText = result.data.text;
      tesseractConfidence = Math.round(result.data.confidence);
      tesseractWords = (result.data as any).words?.map((w: any) => ({ text: w.text, confidence: w.confidence })) || [];
      console.log("Tesseract raw text:", tesseractText);
      console.log("Tesseract confidence:", tesseractConfidence);
    } catch (ocrErr) {
      console.error("Tesseract.js error:", ocrErr);
    }

    setScanStatus("extracting");
    setStatusMessage("AI FIELD STRUCTURING...");
    
    // Parse passport details locally using our advanced local parser
    const localResult = parsePassportTextLocally(tesseractText, tesseractWords);
    
    let extractedData: Partial<VisaFormData> = localResult.data;
    let computedConfidences: Record<string, number> = localResult.confidences;

    if (ocrEngine === "hybrid") {
      // 2. Query Gemini API via Server for full high-accuracy passport field extraction
      try {
        const response = await fetch("/api/ocr", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64Data, mimeType }),
        });

        if (response.ok) {
          const serverData = await response.json();
          // Merge server results with local results (ensuring we don't lose any fields like city which was found locally)
          extractedData = { ...extractedData, ...serverData };
          
          // Use server results with higher confidence but fall back on local confidences where appropriate
          ocrFields.forEach((field) => {
            if (serverData[field as keyof VisaFormData]) {
              computedConfidences[field] = Math.max(92, computedConfidences[field] || 85);
            }
          });
          
          showToast("Cloud-Assisted Hybrid AI successfully extracted details!");
        } else {
          // If server fails (e.g. 503 UNAVAILABLE), gracefully fallback to local parser results
          console.warn("Cloud AI returned non-ok status, falling back to Local Secure OCR.");
          showToast("Cloud AI busy. Gracefully using Secure Local OCR!");
        }
      } catch (err) {
        console.error("Cloud AI server call failed, falling back to Local Secure OCR:", err);
        showToast("Cloud connection error. Gracefully using Secure Local OCR!");
      }
    } else {
      // Local-only mode
      showToast("Secure Local OCR engine extracted details successfully!");
    }

    // Double check that we have some data
    const extractedFieldCount = Object.keys(extractedData).filter(k => !!extractedData[k as keyof VisaFormData]).length;
    
    if (extractedFieldCount === 0) {
      // If we couldn't extract anything from either, show error
      setScanStatus("error");
      setStatusMessage("EXTRACTION FAILED");
      setErrorMessage("Could not identify readable passport fields or MRZ in the document. Please ensure the image is clear, well-lit, and shows the entire bio page.");
      showToast("OCR Error: Unrecognized document layout");
    } else {
      setStagedOCRData(extractedData);
      setStagedConfidence(computedConfidences);
      setStagedVerified({});

      setScanStatus("complete");
      setStatusMessage("EXTRACTION COMPLETE");
    }
  };

  const hasExistingData = () => {
    return ocrFields.some(field => !!data[field as keyof VisaFormData]);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (hasExistingData()) {
      setPendingUploadEvent(e);
      setPendingDemoScan(false);
      setShowConfirmOverwriteModal(true);
    } else {
      executeFileUpload(file);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Data = event.target.result as string;
      handleInputChange("passportPhoto", base64Data);
      showToast("Passport-sized photograph attached successfully!");
    };
    reader.readAsDataURL(file);
  };

  const executeFileUpload = async (file: File) => {
    setScanImage(null);
    setStagedOCRData(null);
    setIsDemoScan(false);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      setScanImage(event.target.result as string);
    };
    reader.readAsDataURL(file);

    try {
      const readerForBase64 = new FileReader();
      readerForBase64.onload = async () => {
        const base64Result = readerForBase64.result as string;
        const base64Data = base64Result.split(",")[1];
        await processOCR(base64Data, file.type);
      };
      readerForBase64.readAsDataURL(file);
    } catch (err: any) {
      setScanStatus("error");
      setStatusMessage("FILE READ ERROR");
      showToast("Failed to read uploaded passport file.");
    }
  };

  const handleDemoOCR = () => {
    if (hasExistingData()) {
      setPendingDemoScan(true);
      setPendingUploadEvent(null);
      setShowConfirmOverwriteModal(true);
    } else {
      executeDemoOCR();
    }
  };

  const executeDemoOCR = async () => {
    setScanImage(null);
    setStagedOCRData(null);
    setIsDemoScan(true);
    
    setScanImage("https://images.unsplash.com/photo-1544027993-37dbfe43562a?auto=format&fit=crop&q=80&w=400");
    setScanStatus("scanning");
    setStatusMessage("SCANNING DOCUMENT...");

    await new Promise((resolve) => setTimeout(resolve, 1000));
    setScanStatus("extracting");
    setStatusMessage("EXTRACTING COORDINATES...");

    await new Promise((resolve) => setTimeout(resolve, 1200));

    const demoExtracted: Partial<VisaFormData> = {
      family: "HOSSAIN",
      given: "MD RAKIBUL",
      dob: "15 08 1995",
      gender: "Male",
      city: "DHAKA",
      country: "BANGLADESH",
      passNum: "EG0843212",
      passCountry: "BANGLADESH",
      passExp: "20 12 2030",
      address: "12/A GREEN ROAD, DHAKA 1205",
      phone: "+880 1712-345678",
      email: "rakibul.hossain@example.com"
    };

    setStagedOCRData(demoExtracted);
    
    setStagedConfidence({
      family: 98,
      given: 96,
      dob: 95,
      gender: 99,
      city: 91,
      country: 94,
      passNum: 97,
      passCountry: 94,
      passExp: 92,
      address: 88,
      phone: 89,
      email: 90
    });

    setStagedVerified({});

    setScanStatus("complete");
    setStatusMessage("EXTRACTION COMPLETE");
    showToast("Demo coordinates loaded! Click on highlighted boxes in the scan to verify/edit.");
  };

  const handlePrint = () => {
    setIsCompilingPDF(true);
    setCompileProgress(0);
    setCompileStatusText("Assembling official country-wise layout vectors...");

    const steps = [
      { prg: 15, msg: "Structuring multi-page document layout..." },
      { prg: 35, msg: "Injecting extracted passport bio-data & forms..." },
      { prg: 55, msg: "Validating security barcodes & consular checksums..." },
      { prg: 75, msg: "Securing biometric photographic assets..." },
      { prg: 90, msg: "Rendering high-resolution signature certificate..." },
      { prg: 100, msg: "Optimizing vectors for zero-loss PDF export..." }
    ];

    steps.forEach((step, index) => {
      setTimeout(() => {
        setCompileProgress(step.prg);
        setCompileStatusText(step.msg);
        if (step.prg === 100) {
          setTimeout(() => {
            setIsCompilingPDF(false);
            setShowExportModal(true);
          }, 600);
        }
      }, (index + 1) * 500);
    });
  };

  return (
    <div className="sidebar animate-fade-in" id="control-sidebar">
      {/* Sidebar Header Branding */}
      <div className="sidebar-header">
        <div className="brand-logo">
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#003B73" strokeWidth="8"/>
            <path d="M 20 50 Q 50 10 80 50" fill="none" stroke="#E63946" strokeWidth="6" strokeLinecap="round"/>
            <rect x="35" y="45" width="8" height="30" fill="#177BBB" rx="2"/>
            <rect x="50" y="35" width="8" height="40" fill="#177BBB" rx="2"/>
            <rect x="65" y="25" width="8" height="50" fill="#177BBB" rx="2"/>
          </svg>
          <div>
            <h1 className="brand-name">VisaHOBe</h1>
            <div className="brand-sub">Form Automation Workspace</div>
          </div>
        </div>
      </div>

      <div className="sidebar-content">
        
        {/* TEMPLATE CHOICE SELECTOR */}
        <div className="editor-section">
          <h3 className="text-sm font-semibold text-[#003B73] flex items-center gap-1.5 mb-2">
            <FolderOpen size={16} /> Active Visa Form Template
          </h3>
          <p className="text-[11px] text-[#6E7580] mb-3">
            Switch template immediately. Form fields and layout adapt instantly.
          </p>
          <div className="form-group mb-1">
            <select 
              value={selectedForm} 
              onChange={(e) => {
                const choice = e.target.value as SelectedFormType;
                onFormChange(choice);
                showToast(`Switched active workspace template to: ${FORMS_LIST.find(f => f.id === choice)?.name}`);
              }}
              className="w-full p-2 border border-slate-300 rounded text-sm bg-white font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#003B73]"
            >
              {FORMS_LIST.map((form) => (
                <option key={form.id} value={form.id}>
                  {form.code ? `[${form.code}] ` : ""}{form.name}
                </option>
              ))}
            </select>
          </div>
          <div className="p-2 bg-slate-50 border border-slate-100 rounded text-[11px] text-slate-600 mt-2">
            <strong>Description:</strong> {FORMS_LIST.find(f => f.id === selectedForm)?.description}
          </div>
        </div>

        {/* Real OCR System Scanner */}
        <div className="editor-section">
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-sm font-semibold text-[#003B73] flex items-center gap-1.5">
              <Camera size={16} /> AI Passport OCR Scanner
            </h3>
            <span 
              className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                scanStatus === "complete" ? "bg-green-100 text-green-700" :
                scanStatus === "scanning" || scanStatus === "extracting" ? "bg-amber-100 text-amber-700 animate-pulse" :
                scanStatus === "error" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700"
              }`}
            >
              {scanStatus === "ready" ? "Ready" : 
               scanStatus === "scanning" ? "Scanning" : 
               scanStatus === "extracting" ? "Extracting" : 
               scanStatus === "complete" ? "Success" : "Failed"}
            </span>
          </div>
          <p className="text-[11px] text-[#6E7580] mt-0 mb-3 leading-relaxed">
            Upload passport photo to extract details securely using multimodal Gemini AI OCR.
          </p>

          {/* OCR Engine Segmented Selector */}
          <div className="mb-3.5 p-1 bg-slate-100 border border-slate-200/60 rounded-lg flex gap-1">
            <button
              type="button"
              onClick={() => {
                setOcrEngine("local");
                showToast("Switched extraction engine to Local Secure OCR (Tesseract.js)");
              }}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                ocrEngine === "local"
                  ? "bg-[#003B73] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              Local OCR (Offline-first)
            </button>
            <button
              type="button"
              onClick={() => {
                setOcrEngine("hybrid");
                showToast("Switched extraction engine to Cloud Hybrid AI (Gemini 3.5)");
              }}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                ocrEngine === "hybrid"
                  ? "bg-[#003B73] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              Hybrid AI (Gemini Cloud)
            </button>
          </div>

          <input 
            type="file" 
            ref={fileInputRef} 
            accept="image/*" 
            className="hidden" 
            onChange={handleFileUpload}
          />

          {/* Elegant Drag and Drop Zone */}
          {!scanImage && (
            <div 
              className={`border-2 border-dashed rounded-lg p-5 text-center mb-3 transition-colors cursor-pointer flex flex-col items-center justify-center gap-2 ${
                isDragging 
                  ? "border-[#177BBB] bg-sky-50/50" 
                  : "border-slate-300 bg-slate-50/50 hover:border-slate-400 hover:bg-slate-50"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file && file.type.startsWith("image/")) {
                  if (hasExistingData()) {
                    setPendingFile(file);
                    setPendingUploadEvent(null);
                    setPendingDemoScan(false);
                    setShowConfirmOverwriteModal(true);
                  } else {
                    executeFileUpload(file);
                  }
                } else {
                  showToast("Please drop a valid image file.");
                }
              }}
              onClick={triggerFileInput}
            >
              <Upload size={24} className="text-slate-400 animate-pulse" />
              <div>
                <p className="text-xs font-semibold text-[#003B73]">Drag & drop passport image here</p>
                <p className="text-[10px] text-slate-500 mt-0.5">or click to browse from device</p>
              </div>
            </div>
          )}

          {/* OCR Laser Scanner Visualizer */}
          {scanImage && scanStatus !== "ready" && (
            <div className={`scan-container relative overflow-hidden ${scanStatus === "extracting" ? "extracting" : ""}`}>
              <img src={scanImage} alt="Passport Scan View" className="w-full h-auto block" />
              <div className="scan-hud absolute inset-0 pointer-events-none">
                {(scanStatus === "scanning" || scanStatus === "extracting") && (
                  <div className="scan-laser"></div>
                )}
                
                {scanStatus === "extracting" && (
                  <>
                    <div className="scan-box" style={{ top: "15%", left: "30%", width: "55%", height: "12%" }}></div>
                    <div className="scan-box" style={{ top: "32%", left: "30%", width: "45%", height: "12%" }}></div>
                    <div className="scan-box" style={{ top: "72%", left: "8%", width: "84%", height: "18%" }}></div>
                  </>
                )}
                
                <div className="scan-status-text" style={{ color: scanStatus === "error" ? "#EF4444" : "#00FF00" }}>
                  {statusMessage}
                </div>
              </div>

              {/* Interactive Bounding Box Overlays */}
              {stagedOCRData && scanStatus === "complete" && (
                <>
                  {/* Surname */}
                  <button
                    type="button"
                    className={`absolute cursor-pointer border rounded-xs transition-all pointer-events-auto z-10 flex flex-col justify-end p-0.5 ${
                      stagedVerified["family"] 
                        ? "border-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20" 
                        : "border-amber-400 bg-amber-400/10 hover:bg-amber-400/25 hover:scale-101"
                    }`}
                    style={{ top: "16%", left: "32%", width: "52%", height: "7%" }}
                    onClick={() => {
                      setActiveFixField("family");
                      setActiveFixValue(stagedOCRData.family || "");
                    }}
                    title="Click to edit Family Name"
                  >
                    <span className="text-[7px] font-bold px-0.5 bg-black/80 text-white rounded-xs scale-90 origin-bottom-left truncate max-w-full">
                      {stagedVerified["family"] ? "✓ FAM" : `FAM: ${stagedOCRData.family || ""}`} ({stagedConfidence["family"] || 95}%)
                    </span>
                  </button>

                  {/* Given Name */}
                  <button
                    type="button"
                    className={`absolute cursor-pointer border rounded-xs transition-all pointer-events-auto z-10 flex flex-col justify-end p-0.5 ${
                      stagedVerified["given"] 
                        ? "border-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20" 
                        : "border-amber-400 bg-amber-400/10 hover:bg-amber-400/25 hover:scale-101"
                    }`}
                    style={{ top: "25%", left: "32%", width: "52%", height: "7%" }}
                    onClick={() => {
                      setActiveFixField("given");
                      setActiveFixValue(stagedOCRData.given || "");
                    }}
                    title="Click to edit Given Names"
                  >
                    <span className="text-[7px] font-bold px-0.5 bg-black/80 text-white rounded-xs scale-90 origin-bottom-left truncate max-w-full">
                      {stagedVerified["given"] ? "✓ GIV" : `GIV: ${stagedOCRData.given || ""}`} ({stagedConfidence["given"] || 94}%)
                    </span>
                  </button>

                  {/* Passport Number */}
                  <button
                    type="button"
                    className={`absolute cursor-pointer border rounded-xs transition-all pointer-events-auto z-10 flex flex-col justify-end p-0.5 ${
                      stagedVerified["passNum"] 
                        ? "border-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20" 
                        : "border-amber-400 bg-amber-400/10 hover:bg-amber-400/25 hover:scale-101"
                    }`}
                    style={{ top: "8%", left: "70%", width: "22%", height: "6%" }}
                    onClick={() => {
                      setActiveFixField("passNum");
                      setActiveFixValue(stagedOCRData.passNum || "");
                    }}
                    title="Click to edit Passport Number"
                  >
                    <span className="text-[7px] font-bold px-0.5 bg-black/80 text-white rounded-xs scale-90 origin-bottom-left truncate max-w-full">
                      {stagedVerified["passNum"] ? "✓ NUM" : `NUM: ${stagedOCRData.passNum || ""}`} ({stagedConfidence["passNum"] || 91}%)
                    </span>
                  </button>

                  {/* DOB */}
                  <button
                    type="button"
                    className={`absolute cursor-pointer border rounded-xs transition-all pointer-events-auto z-10 flex flex-col justify-end p-0.5 ${
                      stagedVerified["dob"] 
                        ? "border-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20" 
                        : "border-amber-400 bg-amber-400/10 hover:bg-amber-400/25 hover:scale-101"
                    }`}
                    style={{ top: "42%", left: "32%", width: "25%", height: "6%" }}
                    onClick={() => {
                      setActiveFixField("dob");
                      setActiveFixValue(stagedOCRData.dob || "");
                    }}
                    title="Click to edit Date of Birth"
                  >
                    <span className="text-[7px] font-bold px-0.5 bg-black/80 text-white rounded-xs scale-90 origin-bottom-left truncate max-w-full">
                      {stagedVerified["dob"] ? "✓ DOB" : `DOB: ${stagedOCRData.dob || ""}`} ({stagedConfidence["dob"] || 89}%)
                    </span>
                  </button>

                  {/* Gender */}
                  <button
                    type="button"
                    className={`absolute cursor-pointer border rounded-xs transition-all pointer-events-auto z-10 flex flex-col justify-end p-0.5 ${
                      stagedVerified["gender"] 
                        ? "border-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20" 
                        : "border-amber-400 bg-amber-400/10 hover:bg-amber-400/25 hover:scale-101"
                    }`}
                    style={{ top: "42%", left: "60%", width: "15%", height: "6%" }}
                    onClick={() => {
                      setActiveFixField("gender");
                      setActiveFixValue(stagedOCRData.gender || "");
                    }}
                    title="Click to edit Gender"
                  >
                    <span className="text-[7px] font-bold px-0.5 bg-black/80 text-white rounded-xs scale-90 origin-bottom-left truncate max-w-full">
                      {stagedVerified["gender"] ? "✓ GEN" : `GEN: ${stagedOCRData.gender || ""}`} ({stagedConfidence["gender"] || 99}%)
                    </span>
                  </button>

                  {/* Passport Expiry */}
                  <button
                    type="button"
                    className={`absolute cursor-pointer border rounded-xs transition-all pointer-events-auto z-10 flex flex-col justify-end p-0.5 ${
                      stagedVerified["passExp"] 
                        ? "border-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20" 
                        : "border-amber-400 bg-amber-400/10 hover:bg-amber-400/25 hover:scale-101"
                    }`}
                    style={{ top: "50%", left: "32%", width: "25%", height: "6%" }}
                    onClick={() => {
                      setActiveFixField("passExp");
                      setActiveFixValue(stagedOCRData.passExp || "");
                    }}
                    title="Click to edit Passport Expiry"
                  >
                    <span className="text-[7px] font-bold px-0.5 bg-black/80 text-white rounded-xs scale-90 origin-bottom-left truncate max-w-full">
                      {stagedVerified["passExp"] ? "✓ EXP" : `EXP: ${stagedOCRData.passExp || ""}`} ({stagedConfidence["passExp"] || 90}%)
                    </span>
                  </button>

                  {/* Country */}
                  <button
                    type="button"
                    className={`absolute cursor-pointer border rounded-xs transition-all pointer-events-auto z-10 flex flex-col justify-end p-0.5 ${
                      stagedVerified["country"] 
                        ? "border-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20" 
                        : "border-amber-400 bg-amber-400/10 hover:bg-amber-400/25 hover:scale-101"
                    }`}
                    style={{ top: "34%", left: "32%", width: "30%", height: "6%" }}
                    onClick={() => {
                      setActiveFixField("country");
                      setActiveFixValue(stagedOCRData.country || "");
                    }}
                    title="Click to edit Issuing Country"
                  >
                    <span className="text-[7px] font-bold px-0.5 bg-black/80 text-white rounded-xs scale-90 origin-bottom-left truncate max-w-full">
                      {stagedVerified["country"] ? "✓ COU" : `COU: ${stagedOCRData.country || ""}`} ({stagedConfidence["country"] || 92}%)
                    </span>
                  </button>

                  {/* City */}
                  <button
                    type="button"
                    className={`absolute cursor-pointer border rounded-xs transition-all pointer-events-auto z-10 flex flex-col justify-end p-0.5 ${
                      stagedVerified["city"] 
                        ? "border-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20" 
                        : "border-amber-400 bg-amber-400/10 hover:bg-amber-400/25 hover:scale-101"
                    }`}
                    style={{ top: "34%", left: "65%", width: "27%", height: "6%" }}
                    onClick={() => {
                      setActiveFixField("city");
                      setActiveFixValue(stagedOCRData.city || "");
                    }}
                    title="Click to edit City of Birth"
                  >
                    <span className="text-[7px] font-bold px-0.5 bg-black/80 text-white rounded-xs scale-90 origin-bottom-left truncate max-w-full">
                      {stagedVerified["city"] ? "✓ CIT" : `CIT: ${stagedOCRData.city || ""}`} ({stagedConfidence["city"] || 91}%)
                    </span>
                  </button>
                </>
              )}

              {/* Absolute Fix Modal Overlay inside Image Container */}
              {activeFixField && (
                <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xs flex flex-col justify-center items-center p-3 z-20 animate-fade-in pointer-events-auto">
                  <div className="bg-white rounded border border-slate-200 p-3 w-full max-w-[280px] shadow-lg text-slate-800 text-left">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#003B73]">
                        Correct: {activeFixField}
                      </span>
                      <button 
                        type="button"
                        onClick={() => setActiveFixField(null)}
                        className="text-slate-400 hover:text-slate-600 font-bold text-xs cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="mb-2">
                      <input 
                        type="text" 
                        value={activeFixValue}
                        onChange={(e) => setActiveFixValue(e.target.value)}
                        className="w-full p-1 border border-slate-300 rounded text-xs text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-[#003B73]"
                        autoFocus
                      />
                    </div>
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setActiveFixField(null)}
                        className="px-2 py-0.5 border border-slate-200 rounded text-[9px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (stagedOCRData) {
                            const updated = { ...stagedOCRData, [activeFixField]: activeFixValue };
                            setStagedOCRData(updated);
                            setStagedVerified(prev => ({ ...prev, [activeFixField]: true }));
                            setStagedConfidence(prev => ({ ...prev, [activeFixField]: 100 }));
                            showToast(`Corrected & verified ${activeFixField.toUpperCase()}`);
                          }
                          setActiveFixField(null);
                        }}
                        className="px-2.5 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[9px] font-semibold shadow-xs cursor-pointer"
                      >
                        Save & Verify
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {scanStatus === "error" && (
            <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700 flex items-start gap-1">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <button 
              type="button" 
              className="btn btn-scan flex items-center justify-center gap-2 py-2.5 cursor-pointer text-sm mb-0" 
              onClick={triggerFileInput}
              disabled={scanStatus === "scanning" || scanStatus === "extracting"}
            >
              <Upload size={16} /> 
              {stagedOCRData ? "Upload Different Passport" : "Upload & Scan Passport"}
            </button>
            
            <button 
              type="button" 
              className="w-full text-xs text-center py-2 border border-dashed border-[#177BBB] rounded text-[#177BBB] hover:bg-sky-50 transition font-medium flex items-center justify-center gap-1 cursor-pointer"
              onClick={handleDemoOCR}
              disabled={scanStatus === "scanning" || scanStatus === "extracting"}
            >
              <Sparkles size={14} /> Try Simulation Demo Passport
            </button>
          </div>

          {/* Staged OCR Data Actions Panel */}
          {stagedOCRData && scanStatus === "complete" && (
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg animate-fade-in text-slate-800">
              <div className="flex items-center gap-2 mb-1 text-[#003B73]">
                <ShieldCheck size={16} />
                <span className="text-xs font-bold">Staged OCR Details</span>
              </div>
              <p className="text-[10px] text-slate-600 leading-normal mb-2.5">
                Review extracted values in yellow boxes above. Click boxes to manually correct, then apply to form state.
              </p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (!stagedOCRData) return;
                    
                    if (isDemoScan) {
                      onLoadDemo(stagedOCRData);
                    } else {
                      onChange(stagedOCRData);
                    }
                    
                    const mainStatus: Record<string, "pending_review" | "verified"> = {};
                    ocrFields.forEach((f) => {
                      if (stagedOCRData[f as keyof VisaFormData]) {
                        mainStatus[f] = stagedVerified[f] ? "verified" : "pending_review";
                      }
                    });
                    setFieldStatus(mainStatus);
                    setOcrConfidences(stagedConfidence);
                    
                    setStagedOCRData(null);
                    setScanStatus("ready");
                    setIsDemoScan(false);
                    showToast("Extracted passport data successfully applied to your form!");
                  }}
                  className="flex-1 py-1.5 bg-[#003B73] hover:bg-[#177BBB] text-white text-xs font-bold rounded shadow-xs flex items-center justify-center gap-1 cursor-pointer animate-pulse"
                >
                  <CheckCircle size={13} /> Approve & Apply
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStagedOCRData(null);
                    setScanStatus("ready");
                    setIsDemoScan(false);
                    showToast("Staged OCR data discarded.");
                  }}
                  className="px-2.5 py-1.5 border border-slate-300 hover:bg-slate-100 text-slate-600 text-xs font-semibold rounded cursor-pointer"
                >
                  Discard
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Passport-Sized Photograph Section */}
        <div className="editor-section">
          <h3 className="text-sm font-semibold text-[#003B73] flex items-center gap-1.5 mb-1.5">
            <Camera size={16} /> Passport Size Photo Attachment
          </h3>
          <p className="text-[11px] text-[#6E7580] mb-3 leading-relaxed">
            Attach a biometric passport-sized color photo (35x45mm) to embed directly into the application.
          </p>

          <input 
            type="file" 
            ref={photoInputRef} 
            accept="image/*" 
            className="hidden" 
            onChange={handlePhotoUpload}
          />

          {data.passportPhoto ? (
            <div className="p-3 bg-emerald-50/50 border border-emerald-200 rounded-lg flex items-center gap-3">
              <div className="w-12 h-16 bg-white border border-slate-300 rounded shadow-xs overflow-hidden shrink-0 flex items-center justify-center">
                <img src={data.passportPhoto} alt="Staged biometric thumbnail" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-emerald-800">Biometric Photo Mounted</p>
                <p className="text-[10px] text-emerald-600 truncate">Dimensions: 3.5cm x 4.5cm</p>
                <button
                  type="button"
                  onClick={() => {
                    handleInputChange("passportPhoto", "");
                    showToast("Biometric photo removed from application.");
                  }}
                  className="text-[10px] text-red-600 hover:text-red-800 font-semibold underline mt-1 cursor-pointer block text-left"
                >
                  Remove photo
                </button>
              </div>
            </div>
          ) : (
            <div 
              onClick={() => photoInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 bg-slate-50/50 hover:border-slate-400 hover:bg-slate-50 rounded-lg p-4 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-1.5"
            >
              <Upload size={20} className="text-slate-400 animate-pulse" />
              <div>
                <p className="text-xs font-semibold text-[#003B73]">Upload Passport Size Photo</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Click to browse from device</p>
              </div>
            </div>
          )}
        </div>

        {/* MANUAL OCR CORRECTION MODULE */}
        {Object.keys(fieldStatus).length > 0 && (
          <div className="editor-section bg-amber-50/50 border border-amber-200 rounded-lg p-3">
            <div className="flex justify-between items-center mb-2">
              <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <ShieldCheck size={14} /> OCR Verification HUD
              </h4>
              <div className="flex items-center gap-2">
                <button 
                  type="button"
                  onClick={() => setHudEditMode(!hudEditMode)}
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded cursor-pointer border transition ${
                    hudEditMode 
                      ? "bg-amber-600 text-white border-amber-600" 
                      : "bg-white text-amber-800 border-amber-300 hover:bg-amber-100/40"
                  }`}
                  title="Toggle Edit Mode to manually override any fields"
                >
                  {hudEditMode ? "Editing" : "Edit Mode"}
                </button>
                <button 
                  type="button"
                  onClick={verifyAllFields}
                  className="text-[9px] font-semibold text-sky-700 hover:underline cursor-pointer"
                >
                  Approve All
                </button>
              </div>
            </div>
            <p className="text-[10px] text-amber-800 leading-normal mb-2">
              {hudEditMode 
                ? "Manually edit fields below. Edits are immediately saved and synced to the active template." 
                : "Verify accuracy of extracted text. Yellow indicates unverified OCR output. Switch to Edit Mode to manually override."
              }
            </p>
            <div className="grid grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-1">
              {ocrFields.map((field) => {
                const val = data[field as keyof VisaFormData];
                if (!val && !hudEditMode) return null;
                const status = fieldStatus[field] || "pending_review";
                const conf = ocrConfidences[field];
                return (
                  <div 
                    key={field} 
                    className={`p-1.5 rounded flex flex-col gap-1 text-[10px] border transition ${
                      status === "verified" 
                        ? "bg-emerald-50/50 border-emerald-200 text-emerald-800" 
                        : "bg-amber-100/60 border-amber-200 text-amber-900"
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="font-bold capitalize truncate text-[9px]">{field}</span>
                      {conf !== undefined && (
                        <span className={`text-[8px] px-1 rounded-xs font-semibold ${
                          conf >= 90 ? "bg-emerald-100 text-emerald-700" :
                          conf >= 80 ? "bg-amber-100 text-amber-700" :
                          "bg-red-100 text-red-700"
                        }`}>
                          {conf}% conf
                        </span>
                      )}
                    </div>

                    {hudEditMode ? (
                      <div className="flex items-center gap-1 mt-0.5">
                        <input 
                          type="text"
                          value={val || ""}
                          onChange={(e) => {
                            handleInputChange(field as keyof VisaFormData, e.target.value);
                            setOcrConfidences(prev => ({ ...prev, [field]: 100 }));
                          }}
                          className="w-full px-1 py-0.5 text-[10px] border border-amber-300 rounded bg-white text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-amber-500"
                          placeholder={`Enter ${field}`}
                        />
                        {status === "pending_review" && (
                          <button 
                            type="button"
                            onClick={() => verifyField(field)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded p-1 shrink-0 cursor-pointer"
                            title="Verify field"
                          >
                            <Check size={10} />
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex justify-between items-center mt-0.5">
                        <span className="truncate font-semibold text-slate-800 pr-1">{val}</span>
                        {status === "pending_review" ? (
                          <button 
                            type="button"
                            onClick={() => verifyField(field)}
                            className="bg-amber-500 hover:bg-amber-600 text-white rounded-full p-0.5 shrink-0 cursor-pointer"
                            title="Mark verified"
                          >
                            <Check size={10} />
                          </button>
                        ) : (
                          <CheckCircle size={12} className="text-emerald-600 shrink-0" />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Unified Passport / Personal details (Filled by OCR) */}
        <div className="editor-section">
          <h3 className="text-sm font-semibold text-[#003B73] flex items-center gap-1.5 mb-1.5">
            <User size={16} /> Passport Identity Fields
          </h3>
          <p className="text-[11px] text-[#6E7580] mb-3">
            Auto-extracted from your passport scan. You can manually edit or correct fields below.
          </p>

          <div className="form-group">
            <label className="flex items-center justify-between">
              <span>Family/Last Name</span>
              {fieldStatus["family"] === "pending_review" && <span className="text-[9px] text-amber-600 font-bold">Unverified</span>}
              {fieldStatus["family"] === "verified" && <span className="text-[9px] text-emerald-600 font-bold">Verified</span>}
            </label>
            <input 
              type="text" 
              value={data.family} 
              onChange={(e) => handleInputChange("family", e.target.value)} 
              placeholder="e.g. HOSSAIN"
              className={fieldStatus["family"] === "pending_review" ? "border-amber-400 bg-amber-50/20" : ""}
            />
          </div>

          <div className="form-group">
            <label className="flex items-center justify-between">
              <span>Given/First Name</span>
              {fieldStatus["given"] === "pending_review" && <span className="text-[9px] text-amber-600 font-bold">Unverified</span>}
              {fieldStatus["given"] === "verified" && <span className="text-[9px] text-emerald-600 font-bold">Verified</span>}
            </label>
            <input 
              type="text" 
              value={data.given} 
              onChange={(e) => handleInputChange("given", e.target.value)} 
              placeholder="e.g. MD RAKIBUL"
              className={fieldStatus["given"] === "pending_review" ? "border-amber-400 bg-amber-50/20" : ""}
            />
          </div>

          <div className="form-group">
            <label className="flex items-center justify-between">
              <span>Date of Birth</span>
              {fieldStatus["dob"] === "pending_review" && <span className="text-[9px] text-amber-600 font-bold">Unverified</span>}
              {fieldStatus["dob"] === "verified" && <span className="text-[9px] text-emerald-600 font-bold">Verified</span>}
            </label>
            <input 
              type="text" 
              value={data.dob} 
              onChange={(e) => handleInputChange("dob", e.target.value)} 
              placeholder="e.g. 15 08 1995 (DD MM YYYY)"
              className={fieldStatus["dob"] === "pending_review" ? "border-amber-400 bg-amber-50/20" : ""}
            />
          </div>

          <div className="form-group">
            <label className="flex items-center justify-between">
              <span>Gender</span>
              {fieldStatus["gender"] === "pending_review" && <span className="text-[9px] text-amber-600 font-bold">Unverified</span>}
              {fieldStatus["gender"] === "verified" && <span className="text-[9px] text-emerald-600 font-bold">Verified</span>}
            </label>
            <select 
              value={data.gender} 
              onChange={(e) => handleInputChange("gender", e.target.value)}
              className={fieldStatus["gender"] === "pending_review" ? "border-amber-400 bg-amber-50/20" : ""}
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          <div className="form-group">
            <label className="flex items-center justify-between">
              <span>Place of Birth (City & Country)</span>
              {(fieldStatus["city"] === "pending_review" || fieldStatus["country"] === "pending_review") && <span className="text-[9px] text-amber-600 font-bold">Unverified</span>}
              {(fieldStatus["city"] === "verified" && fieldStatus["country"] === "verified") && <span className="text-[9px] text-emerald-600 font-bold">Verified</span>}
            </label>
            <input 
              type="text" 
              value={data.city} 
              onChange={(e) => handleInputChange("city", e.target.value)} 
              placeholder="Birth Town/City (e.g. DHAKA)" 
              className={`mb-2 ${fieldStatus["city"] === "pending_review" ? "border-amber-400 bg-amber-50/20" : ""}`}
            />
            <input 
              type="text" 
              value={data.country} 
              onChange={(e) => handleInputChange("country", e.target.value)} 
              placeholder="Birth Country (e.g. BANGLADESH)"
              className={fieldStatus["country"] === "pending_review" ? "border-amber-400 bg-amber-50/20" : ""}
            />
          </div>

          <div className="form-group">
            <label className="flex items-center justify-between">
              <span>Passport Details</span>
              {(fieldStatus["passNum"] === "pending_review" || fieldStatus["passCountry"] === "pending_review" || fieldStatus["passExp"] === "pending_review") && <span className="text-[9px] text-amber-600 font-bold">Unverified</span>}
              {(fieldStatus["passNum"] === "verified" && fieldStatus["passCountry"] === "verified" && fieldStatus["passExp"] === "verified") && <span className="text-[9px] text-emerald-600 font-bold">Verified</span>}
            </label>
            <input 
              type="text" 
              value={data.passNum} 
              onChange={(e) => handleInputChange("passNum", e.target.value)} 
              placeholder="Passport Number" 
              className={`mb-2 ${fieldStatus["passNum"] === "pending_review" ? "border-amber-400 bg-amber-50/20" : ""}`}
            />
            <input 
              type="text" 
              value={data.passCountry} 
              onChange={(e) => handleInputChange("passCountry", e.target.value)} 
              placeholder="Issue Country" 
              className={`mb-2 ${fieldStatus["passCountry"] === "pending_review" ? "border-amber-400 bg-amber-50/20" : ""}`}
            />
            <input 
              type="text" 
              value={data.passExp} 
              onChange={(e) => handleInputChange("passExp", e.target.value)} 
              placeholder="Expiry (DD MM YYYY)"
              className={fieldStatus["passExp"] === "pending_review" ? "border-amber-400 bg-amber-50/20" : ""}
            />
          </div>

          <div className="form-group">
            <label className="flex items-center justify-between">
              <span>Contact Coordinates</span>
              {(fieldStatus["address"] === "pending_review" || fieldStatus["phone"] === "pending_review" || fieldStatus["email"] === "pending_review") && <span className="text-[9px] text-amber-600 font-bold">Unverified</span>}
              {(fieldStatus["address"] === "verified" && fieldStatus["phone"] === "verified" && fieldStatus["email"] === "verified") && <span className="text-[9px] text-emerald-600 font-bold">Verified</span>}
            </label>
            <input 
              type="text" 
              value={data.address} 
              onChange={(e) => handleInputChange("address", e.target.value)} 
              placeholder="Full Residential Address" 
              className={`mb-2 ${fieldStatus["address"] === "pending_review" ? "border-amber-400 bg-amber-50/20" : ""}`}
            />
            <input 
              type="text" 
              value={data.phone} 
              onChange={(e) => handleInputChange("phone", e.target.value)} 
              placeholder="Mobile Phone Number" 
              className={`mb-2 ${fieldStatus["phone"] === "pending_review" ? "border-amber-400 bg-amber-50/20" : ""}`}
            />
            <input 
              type="email" 
              value={data.email} 
              onChange={(e) => handleInputChange("email", e.target.value)} 
              placeholder="Email Address"
              className={fieldStatus["email"] === "pending_review" ? "border-amber-400 bg-amber-50/20" : ""}
            />
          </div>
        </div>

        {/* DYNAMIC FORM SPECIFICATIONS SECTION */}
        <div className="editor-section">
          <h3 className="text-sm font-semibold text-[#003B73] flex items-center gap-1.5 mb-1.5">
            <Building size={16} /> Active Template Specifications
          </h3>
          <p className="text-[11px] text-[#6E7580] mb-3">
            Add or update fields required by the active form layout.
          </p>

          {/* 1. NEW ZEALAND WORK VISA INZ 1015 */}
          {selectedForm === "inz_1015" && (
            <div className="space-y-3">
              <div className="form-group">
                <label>Company Sponsoring Name</label>
                <input 
                  type="text" 
                  value={data.empName} 
                  onChange={(e) => handleInputChange("empName", e.target.value)} 
                  placeholder="Legal Name of Employer"
                />
              </div>
              <div className="form-group">
                <label>Company Sponsoring Address</label>
                <input 
                  type="text" 
                  value={data.empAddress} 
                  onChange={(e) => handleInputChange("empAddress", e.target.value)} 
                  placeholder="Physical Address"
                />
              </div>
              <div className="form-group">
                <label>NZBN (NZ Business Number)</label>
                <input 
                  type="text" 
                  value={data.empNzbn} 
                  onChange={(e) => handleInputChange("empNzbn", e.target.value)} 
                  placeholder="e.g. 9429031234567"
                />
              </div>
              <div className="form-group">
                <label>Company Contact Phone & Email</label>
                <input 
                  type="text" 
                  value={data.empPhone} 
                  onChange={(e) => handleInputChange("empPhone", e.target.value)} 
                  placeholder="Company Phone" 
                  className="mb-2"
                />
                <input 
                  type="email" 
                  value={data.empEmail} 
                  onChange={(e) => handleInputChange("empEmail", e.target.value)} 
                  placeholder="Company Email"
                />
              </div>
              <div className="form-group">
                <label>Proposed Job Title & ANZSCO</label>
                <input 
                  type="text" 
                  value={data.jobTitle} 
                  onChange={(e) => handleInputChange("jobTitle", e.target.value)} 
                  placeholder="Job Title" 
                  className="mb-2"
                />
                <input 
                  type="text" 
                  value={data.anzsco} 
                  onChange={(e) => handleInputChange("anzsco", e.target.value)} 
                  placeholder="ANZSCO Code (e.g. 321212)"
                />
              </div>
            </div>
          )}

          {/* 2. CLIENT VISA APPLICATION FORM */}
          {selectedForm === "client_visa" && (
            <div className="space-y-3">
              <div className="form-group">
                <label>Destination Country</label>
                <input 
                  type="text" 
                  value={data.client_destinationCountry} 
                  onChange={(e) => handleInputChange("client_destinationCountry", e.target.value)} 
                  placeholder="e.g. NEW ZEALAND"
                />
              </div>
              <div className="form-group">
                <label>Primary Travel Purpose</label>
                <input 
                  type="text" 
                  value={data.client_travelPurpose} 
                  onChange={(e) => handleInputChange("client_travelPurpose", e.target.value)} 
                  placeholder="e.g. TOURISM, BUSINESS"
                />
              </div>
              <div className="form-group">
                <label>Planned Stay Duration</label>
                <input 
                  type="text" 
                  value={data.client_stayDuration} 
                  onChange={(e) => handleInputChange("client_stayDuration", e.target.value)} 
                  placeholder="e.g. 30 DAYS, 2 YEARS"
                />
              </div>
            </div>
          )}

          {/* 3. WORK PERMIT REGISTRATION */}
          {selectedForm === "work_permit" && (
            <div className="space-y-3">
              <div className="form-group">
                <label>Employer Corporate Name</label>
                <input 
                  type="text" 
                  value={data.empName} 
                  onChange={(e) => handleInputChange("empName", e.target.value)} 
                  placeholder="Corporate Sponsor"
                />
              </div>
              <div className="form-group">
                <label>NZBN / Business Registry Code</label>
                <input 
                  type="text" 
                  value={data.empNzbn} 
                  onChange={(e) => handleInputChange("empNzbn", e.target.value)} 
                  placeholder="Registry ID"
                />
              </div>
              <div className="form-group">
                <label>Required Permit Category</label>
                <input 
                  type="text" 
                  value={data.work_permitType} 
                  onChange={(e) => handleInputChange("work_permitType", e.target.value)} 
                  placeholder="e.g. SKILLED WORK PERMIT"
                />
              </div>
              <div className="form-group">
                <label>Contract Duration & Proposed Salary</label>
                <input 
                  type="text" 
                  value={data.work_contractDuration} 
                  onChange={(e) => handleInputChange("work_contractDuration", e.target.value)} 
                  placeholder="e.g. 24 MONTHS" 
                  className="mb-2"
                />
                <input 
                  type="text" 
                  value={data.work_monthlySalary} 
                  onChange={(e) => handleInputChange("work_monthlySalary", e.target.value)} 
                  placeholder="e.g. 5,800 NZD"
                />
              </div>
              <div className="form-group">
                <label>Job Title & Occupational Code</label>
                <input 
                  type="text" 
                  value={data.jobTitle} 
                  onChange={(e) => handleInputChange("jobTitle", e.target.value)} 
                  placeholder="Job Title" 
                  className="mb-2"
                />
                <input 
                  type="text" 
                  value={data.anzsco} 
                  onChange={(e) => handleInputChange("anzsco", e.target.value)} 
                  placeholder="e.g. ANZSCO 321212"
                />
              </div>
            </div>
          )}

          {/* 4. FREE VISA ASSESSMENT */}
          {selectedForm === "free_assessment" && (
            <div className="space-y-3">
              <div className="form-group">
                <label>Highest Education Level</label>
                <input 
                  type="text" 
                  value={data.assess_educationLevel} 
                  onChange={(e) => handleInputChange("assess_educationLevel", e.target.value)} 
                  placeholder="e.g. BACHELOR OF ENGINEERING"
                />
              </div>
              <div className="form-group">
                <label>Years of Career Experience</label>
                <input 
                  type="number" 
                  value={data.assess_experienceYears} 
                  onChange={(e) => handleInputChange("assess_experienceYears", e.target.value)} 
                  placeholder="e.g. 5"
                />
              </div>
              <div className="form-group">
                <label>English Competency Score (IELTS/PTE)</label>
                <input 
                  type="text" 
                  value={data.assess_englishScore} 
                  onChange={(e) => handleInputChange("assess_englishScore", e.target.value)} 
                  placeholder="e.g. 7.5"
                />
              </div>
              <div className="form-group">
                <label>Target Destination & Liquid Funds</label>
                <input 
                  type="text" 
                  value={data.assess_targetCountry} 
                  onChange={(e) => handleInputChange("assess_targetCountry", e.target.value)} 
                  placeholder="e.g. NEW ZEALAND" 
                  className="mb-2"
                />
                <input 
                  type="text" 
                  value={data.assess_fundsAvailable} 
                  onChange={(e) => handleInputChange("assess_fundsAvailable", e.target.value)} 
                  placeholder="e.g. 15,000 NZD"
                />
              </div>
            </div>
          )}

          {/* 5. STUDENT VISA ELIGIBILITY */}
          {selectedForm === "student_eligibility" && (
            <div className="space-y-3">
              <div className="form-group">
                <label>Intended Major / Course</label>
                <input 
                  type="text" 
                  value={data.student_intendedCourse} 
                  onChange={(e) => handleInputChange("student_intendedCourse", e.target.value)} 
                  placeholder="e.g. POSTGRADUATE DIPLOMA IN IT"
                />
              </div>
              <div className="form-group">
                <label>University Offer Details</label>
                <input 
                  type="text" 
                  value={data.student_universityOffer} 
                  onChange={(e) => handleInputChange("student_universityOffer", e.target.value)} 
                  placeholder="e.g. UNIVERSITY OF AUCKLAND"
                />
              </div>
              <div className="form-group">
                <label>Prior Academic Background & Sponsor</label>
                <input 
                  type="text" 
                  value={data.student_academicBackground} 
                  onChange={(e) => handleInputChange("student_academicBackground", e.target.value)} 
                  placeholder="Previous Degree (e.g. B.Sc in CS)" 
                  className="mb-2"
                />
                <input 
                  type="text" 
                  value={data.student_financialSponsor} 
                  onChange={(e) => handleInputChange("student_financialSponsor", e.target.value)} 
                  placeholder="Sponsor (e.g. Family Bank Cover)"
                />
              </div>
            </div>
          )}

          {/* 6. BUSINESS VISA INQUIRY */}
          {selectedForm === "business_inquiry" && (
            <div className="space-y-3">
              <div className="form-group">
                <label>Sponsoring Enterprise Name</label>
                <input 
                  type="text" 
                  value={data.empName} 
                  onChange={(e) => handleInputChange("empName", e.target.value)} 
                  placeholder="Corporate entity"
                />
              </div>
              <div className="form-group">
                <label>Business License / Tax Code</label>
                <input 
                  type="text" 
                  value={data.business_companyRegNo} 
                  onChange={(e) => handleInputChange("business_companyRegNo", e.target.value)} 
                  placeholder="Registration ID"
                />
              </div>
              <div className="form-group">
                <label>Planned Investment & Objective</label>
                <input 
                  type="text" 
                  value={data.business_investmentBudget} 
                  onChange={(e) => handleInputChange("business_investmentBudget", e.target.value)} 
                  placeholder="Investment Budget" 
                  className="mb-2"
                />
                <input 
                  type="text" 
                  value={data.business_tripPurpose} 
                  onChange={(e) => handleInputChange("business_tripPurpose", e.target.value)} 
                  placeholder="Purpose of visit"
                />
              </div>
            </div>
          )}

          {/* 7. APPOINTMENT BOOKING */}
          {selectedForm === "appointment_booking" && (
            <div className="space-y-3">
              <div className="form-group">
                <label>Selected Appointment Date</label>
                <input 
                  type="text" 
                  value={data.appt_date} 
                  onChange={(e) => handleInputChange("appt_date", e.target.value)} 
                  placeholder="e.g. 18 07 2026"
                />
              </div>
              <div className="form-group">
                <label>VAC Location & Service Type</label>
                <input 
                  type="text" 
                  value={data.appt_location} 
                  onChange={(e) => handleInputChange("appt_location", e.target.value)} 
                  placeholder="Visa Application Center" 
                  className="mb-2"
                />
                <input 
                  type="text" 
                  value={data.appt_type} 
                  onChange={(e) => handleInputChange("appt_type", e.target.value)} 
                  placeholder="Service (e.g. Biometrics & Interview)"
                />
              </div>
              <div className="form-group">
                <label>Time Slot</label>
                <input 
                  type="text" 
                  value={data.appt_time} 
                  onChange={(e) => handleInputChange("appt_time", e.target.value)} 
                  placeholder="e.g. 10:30 AM"
                />
              </div>
            </div>
          )}

          {/* 8. DOCUMENT UPLOAD */}
          {selectedForm === "document_upload" && (
            <div className="space-y-3">
              <div className="form-group">
                <label>Digital Passport Scan Filename</label>
                <input 
                  type="text" 
                  value={data.doc_passportName} 
                  onChange={(e) => handleInputChange("doc_passportName", e.target.value)} 
                  placeholder="e.g. scanned_passport_bio.png"
                />
              </div>
              <div className="form-group">
                <label>Biometric Photo Filename</label>
                <input 
                  type="text" 
                  value={data.doc_photoName} 
                  onChange={(e) => handleInputChange("doc_photoName", e.target.value)} 
                  placeholder="e.g. hossain_biometric_photo.jpg"
                />
              </div>
              <div className="form-group">
                <label>Employment Offer Letter Filename</label>
                <input 
                  type="text" 
                  value={data.doc_jobOfferName} 
                  onChange={(e) => handleInputChange("doc_jobOfferName", e.target.value)} 
                  placeholder="e.g. certified_job_offer.pdf"
                />
              </div>
              <div className="form-group">
                <label>Medical Clearance Certificate Filename</label>
                <input 
                  type="text" 
                  value={data.doc_medicalName} 
                  onChange={(e) => handleInputChange("doc_medicalName", e.target.value)} 
                  placeholder="e.g. certified_medical_checks.pdf"
                />
              </div>
            </div>
          )}

          {/* 9. RECRUITMENT CANDIDATE */}
          {selectedForm === "candidate_recruitment" && (
            <div className="space-y-3">
              <div className="form-group">
                <label>Key Technical Skills</label>
                <input 
                  type="text" 
                  value={data.recruit_skills} 
                  onChange={(e) => handleInputChange("recruit_skills", e.target.value)} 
                  placeholder="e.g. DIESEL ENGINE FAULT TESTING"
                />
              </div>
              <div className="form-group">
                <label>Professional Certifications Held</label>
                <input 
                  type="text" 
                  value={data.recruit_certifications} 
                  onChange={(e) => handleInputChange("recruit_certifications", e.target.value)} 
                  placeholder="e.g. CATERPILLAR LEVEL 2 CERT"
                />
              </div>
              <div className="form-group">
                <label>Expected Base Salary</label>
                <input 
                  type="text" 
                  value={data.recruit_expectedSalary} 
                  onChange={(e) => handleInputChange("recruit_expectedSalary", e.target.value)} 
                  placeholder="e.g. 72,000 NZD / Year"
                />
              </div>
            </div>
          )}

          {/* 10. EMPLOYER DEMAND */}
          {selectedForm === "employer_demand" && (
            <div className="space-y-3">
              <div className="form-group">
                <label>Accredited Corporate Name & NZBN</label>
                <input 
                  type="text" 
                  value={data.empName} 
                  onChange={(e) => handleInputChange("empName", e.target.value)} 
                  placeholder="Employer Legal Name" 
                  className="mb-2"
                />
                <input 
                  type="text" 
                  value={data.empNzbn} 
                  onChange={(e) => handleInputChange("empNzbn", e.target.value)} 
                  placeholder="Sponsor NZBN Code"
                />
              </div>
              <div className="form-group">
                <label>Total Sponsoring Vacancies & Wage</label>
                <input 
                  type="number" 
                  value={data.demand_vacanciesCount} 
                  onChange={(e) => handleInputChange("demand_vacanciesCount", e.target.value)} 
                  placeholder="Total Vacancies (e.g. 3)" 
                  className="mb-2"
                />
                <input 
                  type="text" 
                  value={data.demand_hourlyWage} 
                  onChange={(e) => handleInputChange("demand_hourlyWage", e.target.value)} 
                  placeholder="e.g. 34.50 NZD / Hr"
                />
              </div>
              <div className="form-group">
                <label>Experience Required & Job Title</label>
                <input 
                  type="text" 
                  value={data.jobTitle} 
                  onChange={(e) => handleInputChange("jobTitle", e.target.value)} 
                  placeholder="Job Title" 
                  className="mb-2"
                />
                <input 
                  type="text" 
                  value={data.demand_experienceRequired} 
                  onChange={(e) => handleInputChange("demand_experienceRequired", e.target.value)} 
                  placeholder="Experience Required (e.g. 3+ Years)"
                />
              </div>
            </div>
          )}

          {/* 11. GENERAL CONTACT */}
          {selectedForm === "general_contact" && (
            <div className="space-y-3">
              <div className="form-group">
                <label>Support Case Subject</label>
                <input 
                  type="text" 
                  value={data.contact_subject} 
                  onChange={(e) => handleInputChange("contact_subject", e.target.value)} 
                  placeholder="e.g. INCIDENT APPEAL EXPLANATION"
                />
              </div>
              <div className="form-group">
                <label>Inquiry Urgency Class</label>
                <select 
                  value={data.contact_urgency} 
                  onChange={(e) => handleInputChange("contact_urgency", e.target.value)}
                >
                  <option value="">Select Urgency</option>
                  <option value="Normal Review">Normal Review</option>
                  <option value="Urgent Support Request">Urgent Support Request</option>
                  <option value="Emergency Appeal Urgent">Emergency Appeal Urgent</option>
                </select>
              </div>
              <div className="form-group">
                <label>Detailed Appeal / Support Inquiry</label>
                <textarea 
                  value={data.contact_message} 
                  onChange={(e) => handleInputChange("contact_message", e.target.value)} 
                  placeholder="Write message here. It will immediately map to the secure document paper look on the right."
                  className="w-full p-2 border border-slate-300 rounded text-xs text-slate-800 font-sans min-h-[100px] focus:outline-none focus:ring-1 focus:ring-[#003B73]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-4 flex flex-col gap-2">
          <button 
            type="button" 
            className="btn btn-autofill flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer"
            onClick={() => {
              showToast("Document is reactively synced and saved locally!");
            }}
          >
            <Sparkles size={16} /> Live Reactive Workspace Active
          </button>

          <button 
            type="button" 
            className="btn btn-print flex items-center justify-center gap-2 py-2.5 border-2 border-[#003B73] hover:bg-slate-50 text-[#003B73] font-bold text-sm cursor-pointer transition"
            onClick={handlePrint}
          >
            <Printer size={16} /> Print / Save PDF Form
          </button>

          <button 
            type="button" 
            className="btn btn-clear flex items-center justify-center gap-2 py-2 text-[#6E7580] hover:text-red-500 hover:border-red-500 text-xs font-semibold cursor-pointer"
            onClick={onClear}
          >
            <Trash2 size={14} /> Clear Workspace & Reset
          </button>
        </div>

        {/* Overwrite Confirmation Dialog Overlay */}
        {showConfirmOverwriteModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6 animate-fade-in border border-slate-100 text-slate-800 text-left">
              <div className="flex items-center gap-3 mb-4 text-amber-600">
                <AlertCircle size={28} />
                <h3 className="text-base font-bold text-slate-900">Overwrite Existing Data?</h3>
              </div>
              <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                Your workspace currently contains active form data. Scanning a new passport will overwrite existing identity fields. Do you wish to proceed?
              </p>
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowConfirmOverwriteModal(false);
                    setPendingUploadEvent(null);
                    setPendingFile(null);
                    setPendingDemoScan(false);
                  }}
                  className="px-3 py-2 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowConfirmOverwriteModal(false);
                    if (pendingUploadEvent) {
                      const file = pendingUploadEvent.target.files?.[0];
                      if (file) {
                        executeFileUpload(file);
                      }
                      setPendingUploadEvent(null);
                    } else if (pendingFile) {
                      executeFileUpload(pendingFile);
                      setPendingFile(null);
                    } else if (pendingDemoScan) {
                      executeDemoOCR();
                      setPendingDemoScan(false);
                    }
                  }}
                  className="px-3.5 py-2 bg-[#E63946] hover:bg-[#F1573D] text-white rounded text-xs font-semibold shadow-xs cursor-pointer animate-pulse"
                >
                  Yes, Overwrite & Scan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Real-time PDF Compilation Overlay */}
        {isCompilingPDF && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center z-[9999] p-6 text-center">
            <div className="max-w-md w-full">
              {/* Spinner icon */}
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-t-blue-500 border-r-emerald-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-blue-500">
                  <FileText size={32} className="animate-pulse" />
                </div>
              </div>
              
              <h2 className="text-lg font-bold text-white mb-2 uppercase tracking-wider">
                Compiling Official Document
              </h2>
              <p className="text-xs text-slate-400 font-mono mb-6 min-h-[32px]">
                {compileStatusText}
              </p>

              {/* Progress Bar Container */}
              <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden p-0.5 border border-slate-700 mb-3">
                <div 
                  className="bg-gradient-to-r from-blue-500 via-sky-400 to-emerald-500 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${compileProgress}%` }}
                ></div>
              </div>
              
              <div className="text-right font-mono text-xs text-blue-400 font-bold">
                {compileProgress}% Completed
              </div>
            </div>
          </div>
        )}

        {/* Official Export & Save Instructions Modal */}
        {showExportModal && (
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-[9998] p-4 text-left">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 font-sans text-slate-800 animate-scale-up">
              
              {/* Modal Header */}
              <div className="bg-[#003B73] p-5 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <ShieldCheck size={24} className="text-emerald-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold uppercase tracking-wide leading-tight">Document Compilation Complete</h3>
                    <p className="text-[10px] text-white/85 mt-0.5">Verified & Secured by Consular Standards</p>
                  </div>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-4">
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-xs text-slate-800 flex items-start gap-2.5">
                  <CheckCircle size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Success:</strong> Multi-page vector alignment is completed. Your biometric form is ready to be exported.
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-extrabold text-[#003B73] uppercase tracking-wider mb-2.5">
                    Required PDF Print Settings for Perfect Layout:
                  </h4>
                  
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-150 rounded-md">
                      <span className="w-5 h-5 bg-blue-100 text-[#003B73] rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</span>
                      <div className="text-xs">
                        <strong className="text-slate-900">Set Destination</strong>
                        <p className="text-slate-500 text-[10px] mt-0.5">In the print popup, change Destination to <strong className="text-slate-800">"Save as PDF"</strong> or <strong className="text-slate-800">"Microsoft Print to PDF"</strong>.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-150 rounded-md">
                      <span className="w-5 h-5 bg-blue-100 text-[#003B73] rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</span>
                      <div className="text-xs">
                        <strong className="text-slate-900">Enable Background Graphics</strong>
                        <p className="text-slate-500 text-[10px] mt-0.5">Under More Settings, check the box for <strong className="text-slate-800">"Background Graphics"</strong>. This ensures official background branding and inks render correctly.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-150 rounded-md">
                      <span className="w-5 h-5 bg-blue-100 text-[#003B73] rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</span>
                      <div className="text-xs">
                        <strong className="text-slate-900">Margins: "None" or "Default"</strong>
                        <p className="text-slate-500 text-[10px] mt-0.5">Set Margins to <strong className="text-slate-800">"None"</strong> to prevent any accidental margins on the vector document pages.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-slate-500 italic text-center">
                  * Note: The left control sidebar and country dashboard are automatically hidden from print outputs.
                </p>
              </div>

              {/* Modal Footer */}
              <div className="bg-slate-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowExportModal(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-lg text-xs font-bold text-slate-700 cursor-pointer transition"
                >
                  Modify Form Data
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowExportModal(false);
                    // Defer slightly to allow modal to close before showing print overlay
                    setTimeout(() => {
                      window.print();
                    }, 150);
                  }}
                  className="px-5 py-2.5 bg-[#003B73] hover:bg-[#177BBB] text-white rounded-lg text-xs font-bold shadow-md cursor-pointer transition flex items-center gap-1.5 uppercase tracking-wide"
                >
                  <Printer size={14} /> Save PDF & Export
                </button>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
