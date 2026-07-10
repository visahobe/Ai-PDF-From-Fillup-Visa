import React, { useState } from "react";
import { VisaFormData, SelectedFormType } from "../types";
import { 
  Clock, 
  CreditCard, 
  MapPin, 
  CheckCircle, 
  AlertCircle, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  CheckSquare, 
  HelpCircle,
  FileText,
  Globe
} from "lucide-react";

interface CountryDashboardProps {
  data: VisaFormData;
  selectedForm: SelectedFormType;
  onSelectForm: (form: SelectedFormType) => void;
  showToast: (msg: string) => void;
}

interface CountryInfo {
  id: SelectedFormType;
  countryName: string;
  flag: string;
  formCode: string;
  fee: string;
  processingTime: string;
  location: string;
  description: string;
  checklist: {
    label: string;
    description: string;
    fieldKey?: keyof VisaFormData;
    required: boolean;
  }[];
}

const COUNTRIES_INFO: CountryInfo[] = [
  {
    id: "inz_1015",
    countryName: "New Zealand",
    flag: "🇳🇿",
    formCode: "INZ 1015",
    fee: "$380 NZD",
    processingTime: "12 - 25 Working Days",
    location: "Immigration New Zealand, Wellington Registry",
    description: "Official Work Visa application for accredited employment sponsor matching ANZSCO specifications.",
    checklist: [
      { label: "Valid Passport", description: "Must have at least 6 months validity from date of entry", fieldKey: "passNum", required: true },
      { label: "Accredited Employer Details", description: "Sponsor name and New Zealand Business Number (NZBN)", fieldKey: "empName", required: true },
      { label: "Job Title & ANZSCO Alignment", description: "Clear heavy trade, academic, or professional classification", fieldKey: "jobTitle", required: true },
      { label: "Contact Coordinates", description: "Verified mobile number and physical address for service", fieldKey: "address", required: true }
    ]
  },
  {
    id: "client_visa",
    countryName: "Australia",
    flag: "🇦🇺",
    formCode: "Form 1419",
    fee: "$150 AUD",
    processingTime: "7 - 14 Days",
    location: "Department of Home Affairs, Canberra Directorate",
    description: "Visitor Tourist Visa Form for short stay tourism, medical visits, or family transit activities.",
    checklist: [
      { label: "Passport Verification", description: "Bio-data coordinates matching OCR extraction logs", fieldKey: "passNum", required: true },
      { label: "Planned Stay Details", description: "Documented stay duration and travel purpose specs", fieldKey: "client_stayDuration", required: true },
      { label: "Residential Registration", description: "Validated contact phone number and home address details", fieldKey: "address", required: true },
      { label: "Flight Booking Proof", description: "Roundtrip travel itinerary documents", required: false }
    ]
  },
  {
    id: "work_permit",
    countryName: "Canada",
    flag: "🇨🇦",
    formCode: "IMM 1295",
    fee: "$155 CAD",
    processingTime: "15 - 30 Working Days",
    location: "IRCC Central Intake Office, Sydney (NS) Registry",
    description: "Application for Work Permit made outside of Canada for skilled, agricultural, or professional roles.",
    checklist: [
      { label: "Primary Passport", description: "Verified Canadian immigration OCR record checks", fieldKey: "passNum", required: true },
      { label: "Sponsor Corporate Details", description: "Registry business name and Canadian tax alignment codes", fieldKey: "empName", required: true },
      { label: "Contract Details", description: "Monthly wage parameters matching regional median scales", fieldKey: "work_monthlySalary", required: true },
      { label: "LMIA Authorization Number", description: "Labour Market Impact Assessment (if applicable)", required: false }
    ]
  },
  {
    id: "free_assessment",
    countryName: "United States",
    flag: "🇺🇸",
    formCode: "DS-160 Summary",
    fee: "$185 USD",
    processingTime: "10 Days + Appointment slot",
    location: "Department of State Consular Bureau, Washington DC",
    description: "Nonimmigrant Visa summary review outlining eligibility, travel schedules, and professional profile evaluation.",
    checklist: [
      { label: "Passport Biometrics", description: "US Government standard OCR character match records", fieldKey: "passNum", required: true },
      { label: "Education Level Review", description: "Documented high school or university credentials", fieldKey: "assess_educationLevel", required: true },
      { label: "Target Destination Stay", description: "Documented state or city plan of visit details", fieldKey: "assess_targetCountry", required: true },
      { label: "Biometric 2x2 Photograph", description: "Certified white background digital photograph asset", required: false }
    ]
  },
  {
    id: "student_eligibility",
    countryName: "United Kingdom",
    flag: "🇬🇧",
    formCode: "UK-VI Student",
    fee: "£490 GBP",
    processingTime: "15 Days (Priority available)",
    location: "UK Visas and Immigration Directorate, Croydon",
    description: "Student eligibility and CAS sponsor audit for enrollment in licensed British academic institutions.",
    checklist: [
      { label: "Passport Credentials", description: "Secure bio-data details matching British Border OCR standards", fieldKey: "passNum", required: true },
      { label: "CAS Offer Details", description: "Sponsoring university intake letter and course info", fieldKey: "student_intendedCourse", required: true },
      { label: "Financial Sponsor Affidavit", description: "Certified bank guarantee or educational sponsor commitment", fieldKey: "student_financialSponsor", required: true },
      { label: "TB Test Clearance Certificate", description: "Required clinical verification receipt", required: false }
    ]
  },
  {
    id: "business_inquiry",
    countryName: "Schengen Europe",
    flag: "🇪🇺",
    formCode: "SCH-2026",
    fee: "€90 EUR",
    processingTime: "15 Calendar Days",
    location: "Harmonized Consular Registry Office, Brussels HQ",
    description: "Standard visa permit details for single or multi-entry business trips inside the Schengen border zone.",
    checklist: [
      { label: "Primary Passport Document", description: "Schengen visa information system standard scanning log", fieldKey: "passNum", required: true },
      { label: "Corporate Business Registry", description: "Sponsoring company incorporation or certificate number", fieldKey: "business_companyRegNo", required: true },
      { label: "Itinerary Budget", description: "Financial investment coordinates or travel credit reserves", fieldKey: "business_investmentBudget", required: true },
      { label: "Compulsory Travel Health Cover", description: "Minimum €30,000 emergency medical insurance cover proof", required: false }
    ]
  }
];

export default function CountryDashboard({ 
  data, 
  selectedForm, 
  onSelectForm, 
  showToast 
}: CountryDashboardProps) {
  const [isOpen, setIsOpen] = useState(true);

  // Find info for the currently selected template country
  const currentCountryInfo = COUNTRIES_INFO.find(c => c.id === selectedForm) || COUNTRIES_INFO[0];

  const handleCountrySelect = (id: SelectedFormType) => {
    onSelectForm(id);
    const country = COUNTRIES_INFO.find(c => c.id === id);
    if (country) {
      showToast(`Switched workspace to official ${country.countryName} visa template (${country.formCode})`);
    }
  };

  const checkItemStatus = (item: typeof currentCountryInfo.checklist[0]) => {
    if (item.fieldKey) {
      const val = data[item.fieldKey as keyof VisaFormData];
      return !!val;
    }
    return false;
  };

  return (
    <div className="bg-white border-b border-slate-200 shadow-xs z-20 font-sans print:hidden">
      {/* Country Icons Bar */}
      <div className="px-5 py-3 flex items-center justify-between border-b border-slate-100 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-50 text-[#003B73] rounded">
            <Globe size={16} />
          </div>
          <div>
            <span className="text-[11px] uppercase tracking-wider font-extrabold text-[#003B73] block leading-none">Consular Country Hub</span>
            <span className="text-[10px] text-slate-500 leading-none">Select country to load official form specifications</span>
          </div>
        </div>

        {/* Horizontal Scrollable Flags/Country Cards */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 max-w-full">
          {COUNTRIES_INFO.map((country) => {
            const isActive = selectedForm === country.id;
            return (
              <button
                key={country.id}
                type="button"
                onClick={() => handleCountrySelect(country.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all shrink-0 ${
                  isActive
                    ? "bg-[#003B73] text-white border-[#003B73] shadow-xs scale-102"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300"
                }`}
              >
                <span className="text-sm">{country.flag}</span>
                <span>{country.countryName}</span>
                <span className={`text-[8px] px-1 rounded-sm ${isActive ? "bg-white/25 text-white" : "bg-slate-200 text-slate-600"}`}>
                  {country.formCode}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-800 border border-slate-200 rounded px-2 py-1 cursor-pointer bg-slate-50 hover:bg-slate-100 transition"
        >
          {isOpen ? (
            <>
              Hide Details <ChevronUp size={12} />
            </>
          ) : (
            <>
              View Details <ChevronDown size={12} />
            </>
          )}
        </button>
      </div>

      {/* Expanded Country Guideline & Checklist Panel */}
      {isOpen && (
        <div className="bg-[#fcfdfe] p-4 border-b border-slate-100 animate-fade-in grid grid-cols-1 md:grid-cols-12 gap-4 text-slate-800">
          
          {/* Section A: Country Meta info */}
          <div className="md:col-span-5 border-r border-slate-100 pr-2">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-2xl">{currentCountryInfo.flag}</span>
              <h2 className="text-sm font-bold text-slate-900 leading-none uppercase">
                {currentCountryInfo.countryName} Official Rules
              </h2>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
              {currentCountryInfo.description}
            </p>

            <div className="space-y-2">
              <div className="flex items-center gap-2.5 text-xs text-slate-700 bg-white border border-slate-100 p-2 rounded shadow-xs">
                <Clock size={15} className="text-amber-500 shrink-0" />
                <div>
                  <span className="font-semibold block text-[10px] uppercase text-slate-400 tracking-wider">Processing Duration</span>
                  <span className="font-bold text-slate-800 text-[11px]">{currentCountryInfo.processingTime}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-slate-700 bg-white border border-slate-100 p-2 rounded shadow-xs">
                <CreditCard size={15} className="text-emerald-500 shrink-0" />
                <div>
                  <span className="font-semibold block text-[10px] uppercase text-slate-400 tracking-wider">Embassy Consular Fee</span>
                  <span className="font-bold text-slate-800 text-[11px]">{currentCountryInfo.fee}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-slate-700 bg-white border border-slate-100 p-2 rounded shadow-xs">
                <MapPin size={15} className="text-[#003B73] shrink-0" />
                <div className="min-w-0">
                  <span className="font-semibold block text-[10px] uppercase text-slate-400 tracking-wider">Official Consulate Office</span>
                  <span className="font-medium text-slate-800 text-[10px] block truncate" title={currentCountryInfo.location}>
                    {currentCountryInfo.location}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section B: Document Auditor (Checks parameters) */}
          <div className="md:col-span-7">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <CheckSquare size={15} className="text-[#003B73]" />
                <h3 className="text-xs font-extrabold text-[#003B73] uppercase tracking-wide">
                  Consular Compliance Auditor
                </h3>
              </div>
              <span className="text-[10px] text-slate-500 italic">Auto-syncs with active dataset</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {currentCountryInfo.checklist.map((item, idx) => {
                const isComplete = checkItemStatus(item);
                return (
                  <div 
                    key={idx} 
                    className={`p-2 rounded-lg border transition ${
                      isComplete 
                        ? "bg-emerald-50/50 border-emerald-100 text-slate-800" 
                        : item.required 
                          ? "bg-amber-50/20 border-amber-200/60 text-slate-700"
                          : "bg-slate-50 border-slate-200 text-slate-500"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className="shrink-0 mt-0.5">
                        {isComplete ? (
                          <CheckCircle size={14} className="text-emerald-600 fill-emerald-50" />
                        ) : item.required ? (
                          <AlertCircle size={14} className="text-amber-500" />
                        ) : (
                          <HelpCircle size={14} className="text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0 leading-tight">
                        <span className={`text-[11px] font-bold block ${isComplete ? "text-slate-800" : "text-slate-700"}`}>
                          {item.label}
                          {item.required && !isComplete && <span className="text-amber-600 text-[9px] font-bold ml-1">*Required</span>}
                          {isComplete && <span className="text-emerald-700 text-[9px] font-bold ml-1">✓ Ready</span>}
                        </span>
                        <p className="text-[9px] text-slate-500 leading-normal mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-2.5 p-2 bg-blue-50/50 border border-blue-100 rounded-lg text-[10px] text-[#003B73] flex items-center gap-2">
              <Sparkles size={13} className="shrink-0 text-amber-500" />
              <span>
                <strong>Smart Advisor:</strong> OCR extracted {Object.keys(data).filter(k => !!data[k as keyof VisaFormData] && ["family", "given", "dob", "passNum"].includes(k)).length}/4 passport biometrics. All items map directly onto correct positions of your printable PDF form.
              </span>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
