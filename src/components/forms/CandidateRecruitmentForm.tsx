import React from "react";
import { VisaFormData } from "../../types";

interface FormProps {
  data: VisaFormData;
  toggleCheck: (id: string) => void;
  isChecked: (id: string, autoCondition?: boolean) => boolean;
  formatVal: (val?: string) => string;
}

export default function CandidateRecruitmentForm({ data, toggleCheck, isChecked, formatVal }: FormProps) {
  return (
    <div className="page" id="candidate-recruitment-page">
      <div className="flex justify-between border-b-2 border-black pb-3">
        <div>
          <div className="brand-blue font-bold text-2xl tracking-tight">GLOBAL RECRUITMENT & WORKFORCE AGENCY</div>
          <div className="text-xl font-bold text-slate-800">CANDIDATE REGISTRATION WORKSPACE</div>
          <div className="text-xs text-slate-500 mt-1">Form RCR-808 | Foreign Candidate Skills & Work History Profile</div>
        </div>
        <div className="border border-blue-500 p-2 text-center bg-blue-50/50 w-44 shrink-0 rounded">
          <div className="font-bold text-xs text-blue-800">CANDIDATE CODE</div>
          <div className="text-sm font-mono mt-1 font-bold text-slate-700">RCR-{data.passNum ? data.passNum.substring(0,4) : "NEW"}</div>
          <div className="text-[10px] mt-0.5 text-slate-500">Status: <span className="text-emerald-600 font-bold">MATCH READY</span></div>
        </div>
      </div>

      <div className="section-bar bg-blue-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section A | Candidate Identity (OCR Sourced)
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Family Name / Surname:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.family)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Given Name(s):</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.given)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Birth Date:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.dob)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Current Location (Country):</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.country)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Contact Phone:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.phone)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-blue-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section B | Professional Profile, Skills & Certifications
      </div>

      <div className="mt-2">
        <span className="text-xs font-bold text-slate-700 block">Key Technical Skills & Frameworks:</span>
        <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
          {formatVal(data.recruit_skills)}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Professional Certifications Held:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.recruit_certifications)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Expected Annual Base Salary:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.recruit_expectedSalary)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-blue-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section C | Pre-Screening Evaluation Checklist
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2 text-xs">
        <div className="border border-slate-200 p-3 bg-slate-50 rounded">
          <div className="font-bold text-blue-900 mb-2">Qualifications Matching:</div>
          <div className="flex items-center gap-2 cursor-pointer mb-1.5" onClick={() => toggleCheck("rcr_edu_chk")}>
            <span className={`box ${isChecked("rcr_edu_chk") ? "checked" : ""}`}></span>
            <span>Education verified against credentials list</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => toggleCheck("rcr_work_chk")}>
            <span className={`box ${isChecked("rcr_work_chk") ? "checked" : ""}`}></span>
            <span>Prior 3+ years work history matches job spec</span>
          </div>
        </div>

        <div className="border border-slate-200 p-3 bg-slate-50 rounded">
          <div className="font-bold text-blue-900 mb-2">Agency Screening:</div>
          <div className="flex items-center gap-2 cursor-pointer mb-1.5" onClick={() => toggleCheck("rcr_ref_chk")}>
            <span className={`box ${isChecked("rcr_ref_chk") ? "checked" : ""}`}></span>
            <span>References validated from previous directors</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => toggleCheck("rcr_english_chk")}>
            <span className={`box ${isChecked("rcr_english_chk") ? "checked" : ""}`}></span>
            <span>English fluency interview successfully cleared</span>
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-black pt-4 flex justify-between">
        <div>
          <span className="text-[10px] block font-bold">CANDIDATE SIGN-OFF</span>
          <div className="line w-64 min-h-[25px] border-b border-slate-400 mt-2"></div>
          <span className="text-[9px] text-slate-500 block mt-1">Authorized Digital Signature</span>
        </div>
        <div className="border border-blue-500 rounded p-1.5 text-[10px] bg-blue-50 font-bold font-mono text-blue-700 rotate-1 uppercase tracking-wider">
          REGISTERED ACTIVE CANDIDATE
        </div>
      </div>

      <div className="footer-text flex justify-between mt-12 text-[8px] text-slate-400 font-sans uppercase">
        <span>Global Workforce Registry RCR-808</span>
        <span>Secure OCR Candidate Sheet</span>
        <span>Page 1 of 1</span>
      </div>
    </div>
  );
}
