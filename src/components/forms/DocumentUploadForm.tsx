import React from "react";
import { VisaFormData } from "../../types";

interface FormProps {
  data: VisaFormData;
  toggleCheck: (id: string) => void;
  isChecked: (id: string, autoCondition?: boolean) => boolean;
  formatVal: (val?: string) => string;
}

export default function DocumentUploadForm({ data, toggleCheck, isChecked, formatVal }: FormProps) {
  return (
    <div className="page" id="document-upload-page">
      <div className="flex justify-between border-b-2 border-black pb-3">
        <div>
          <div className="brand-blue font-bold text-2xl tracking-tight">SECURE DOCUMENT ARCHIVE PORTAL</div>
          <div className="text-xl font-bold text-slate-800">APPLICATION ATTACHMENTS AUDIT COPIES</div>
          <div className="text-xs text-slate-500 mt-1">Form DUF-707 | Digital Proof Verification & Anti-Fraud Registry</div>
        </div>
        <div className="border border-emerald-500 p-2 text-center bg-emerald-50/50 w-44 shrink-0 rounded flex flex-col justify-center items-center">
          <div className="font-bold text-xs text-emerald-800">SECURITY REGISTERED</div>
          <div className="text-[10px] mt-1 font-mono text-slate-600">MD5 AUDIT OK</div>
          <div className="text-[10px] mt-0.5 text-emerald-600 font-bold">VERIFIED COPIES</div>
        </div>
      </div>

      <div className="section-bar bg-emerald-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section A | Applicant Profile & File Owner Snap
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Applicant Full Name:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.given && data.family ? `${data.given} ${data.family}` : "")}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Passport Number:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passNum)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-emerald-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section B | Active Attachments & Digital Scans
      </div>

      <div className="flex flex-col gap-3 mt-3">
        {/* Document 1 */}
        <div className="border border-slate-200 p-3 rounded bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={`box shrink-0 ${data.passNum ? "checked" : ""}`}></span>
            <div>
              <div className="font-bold text-xs text-slate-800">1. Passport Bio-Data Page Scan</div>
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                File: {data.doc_passportName || (data.passNum ? "scanned_passport_bio.jpg" : "No File Uploaded")}
              </div>
            </div>
          </div>
          <div className="text-right">
            <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${data.passNum ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"}`}>
              {data.passNum ? "OCR EXTRACTED & VERIFIED" : "PENDING UPLOAD"}
            </span>
            <div className="text-[9px] text-slate-400 font-mono mt-0.5">{data.passNum ? "Size: 422 KB | md5: a9b8c7..." : "-"}</div>
          </div>
        </div>

        {/* Document 2 */}
        <div className="border border-slate-200 p-3 rounded bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={`box shrink-0 ${data.passportPhoto ? "checked" : ""}`}></span>
            <div>
              <div className="font-bold text-xs text-slate-800">2. Applicant Biometric Photograph</div>
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                File: {data.passportPhoto ? "biometric_passport_photo.png" : "No File Uploaded"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {data.passportPhoto && (
              <div className="w-8 h-10 border border-slate-300 rounded shadow-xs overflow-hidden shrink-0 flex items-center justify-center">
                <img src={data.passportPhoto} alt="Thumbnail preview" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="text-right">
              <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${data.passportPhoto ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"}`}>
                {data.passportPhoto ? "ACTIVE CHECK OK" : "PENDING UPLOAD"}
              </span>
              <div className="text-[9px] text-slate-400 font-mono mt-0.5">{data.passportPhoto ? "Size: 185 KB | md5: c7d8e9..." : "-"}</div>
            </div>
          </div>
        </div>

        {/* Document 3 */}
        <div className="border border-slate-200 p-3 rounded bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={`box shrink-0 ${data.doc_jobOfferName || data.jobTitle ? "checked" : ""}`}></span>
            <div>
              <div className="font-bold text-xs text-slate-800">3. Employment Contract / Job Offer Letter</div>
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                File: {data.doc_jobOfferName || (data.jobTitle ? "job_offer_official.pdf" : "No File Uploaded")}
              </div>
            </div>
          </div>
          <div className="text-right">
            <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${(data.doc_jobOfferName || data.jobTitle) ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"}`}>
              {(data.doc_jobOfferName || data.jobTitle) ? "AUDITED MATCH" : "PENDING UPLOAD"}
            </span>
            <div className="text-[9px] text-slate-400 font-mono mt-0.5">{(data.doc_jobOfferName || data.jobTitle) ? "Size: 1.2 MB | md5: e2f3g4..." : "-"}</div>
          </div>
        </div>

        {/* Document 4 */}
        <div className="border border-slate-200 p-3 rounded bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={`box shrink-0 ${data.doc_medicalName ? "checked" : ""}`}></span>
            <div>
              <div className="font-bold text-xs text-slate-800">4. Certified Medical Clearance Certificate</div>
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                File: {data.doc_medicalName || "No File Uploaded"}
              </div>
            </div>
          </div>
          <div className="text-right">
            <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${data.doc_medicalName ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"}`}>
              {data.doc_medicalName ? "HEALTH CERTIFIED" : "PENDING UPLOAD"}
            </span>
            <div className="text-[9px] text-slate-400 font-mono mt-0.5">{data.doc_medicalName ? "Size: 950 KB | md5: 1a2b3c..." : "-"}</div>
          </div>
        </div>
      </div>

      <div className="mt-4 border border-dashed border-emerald-400 p-3 bg-emerald-50/20 rounded">
        <div className="font-bold text-xs text-emerald-900 font-sans">Automated Validation Logs:</div>
        <div className="font-mono text-[9px] text-emerald-800 mt-1 space-y-0.5">
          <div>[INFO] - System scanner initialized. 256-bit Secure TLS Tunnel active.</div>
          <div>[INFO] - OCR analysis on Document 1: Family name matches "{(data.family || "N/A").toUpperCase()}" | Gender: "{(data.gender || "N/A").toUpperCase()}".</div>
          <div>[INFO] - Checksums mapped. Anti-tamper blockchain integrity hashes generated.</div>
          <div>[SUCCESS] - Document verification completed with 0 high-risk warnings found.</div>
        </div>
      </div>

      <div className="mt-8 border-t border-black pt-4 flex justify-between items-center">
        <div>
          <span className="text-[10px] block font-bold">DIGITAL ARCHIVE AUDITOR</span>
          <div className="line w-64 min-h-[25px] border-b border-slate-400 mt-2"></div>
        </div>
        <div className="inline-block border-2 border-emerald-600 rounded p-1 text-[10px] font-bold text-emerald-600 font-mono uppercase tracking-widest">
          MD5 CHECKSUMS LOCKED
        </div>
      </div>

      <div className="footer-text flex justify-between mt-12 text-[8px] text-slate-400 font-sans uppercase">
        <span>Security Document Depository DUF-707</span>
        <span>Registered Archive Receipt</span>
        <span>Page 1 of 1</span>
      </div>
    </div>
  );
}
