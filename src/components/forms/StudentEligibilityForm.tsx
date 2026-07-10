import React from "react";
import { VisaFormData } from "../../types";

interface FormProps {
  data: VisaFormData;
  toggleCheck: (id: string) => void;
  isChecked: (id: string, autoCondition?: boolean) => boolean;
  formatVal: (val?: string) => string;
}

export default function StudentEligibilityForm({ data, toggleCheck, isChecked, formatVal }: FormProps) {
  return (
    <div className="page" id="student-eligibility-page">
      <div className="flex justify-between border-b-2 border-black pb-3 items-center">
        <div>
          <div className="brand-blue font-bold text-2xl tracking-tight">INTERNATIONAL EDUCATION AUTHORITY</div>
          <div className="text-xl font-bold text-slate-800">STUDENT VISA ELIGIBILITY EVALUATION</div>
          <div className="text-xs text-slate-500 mt-1">Form SVE-404 | Academic Enrollment and Sponsorship Certification</div>
        </div>
        <div className="flex gap-3 shrink-0 items-center">
          <div className="border border-dashed border-indigo-400 bg-slate-50 p-1 w-20 h-24 flex flex-col items-center justify-center text-center relative rounded overflow-hidden">
            {data.passportPhoto ? (
              <img src={data.passportPhoto} alt="Passport photo slot" className="w-full h-full object-cover" />
            ) : (
              <div className="text-[7px] text-slate-400 leading-tight">Attach<br />35x45mm<br />Photo</div>
            )}
          </div>
          <div className="border border-indigo-500 p-2 text-center bg-indigo-50/50 w-44 shrink-0 rounded">
            <div className="font-bold text-xs text-indigo-800">ACADEMIC CLEARANCE</div>
            <div className="text-[10px] mt-1 text-slate-600 font-mono">ID: SVE-{data.passNum ? data.passNum.substring(0,4) : "NEW"}</div>
            <div className="text-[10px] mt-0.5 text-emerald-600 font-bold">APPROVED ENROLLMENT</div>
          </div>
        </div>
      </div>

      <div className="section-bar bg-indigo-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section A | International Student Bio-Profile (OCR Synced)
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Surname / Family Name:</span>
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
          <span className="text-xs font-bold text-slate-700 block">Nationality of Origin:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passCountry)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Passport Identifier:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passNum)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-indigo-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section B | Proposed University Program & Admissions
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Intended Course / Major of Study:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.student_intendedCourse)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Admissions Offer Details (University/School):</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.student_universityOffer)}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <span className="text-xs font-bold text-slate-700 block">Prior Academic Background & Degree Obtained:</span>
        <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
          {formatVal(data.student_academicBackground)}
        </div>
      </div>

      <div className="section-bar bg-indigo-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section C | Financial Viability & Sponsor Credentials
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Primary Financial Sponsor:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.student_financialSponsor)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Contact Phone (Applicant):</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.phone)}
          </div>
        </div>
      </div>

      <div className="mt-4 border border-indigo-200 p-3 bg-indigo-50/30 rounded">
        <div className="font-bold text-xs text-indigo-900">Student Eligibility Checklist:</div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("stud_coe_chk")}>
            <span className={`box ${isChecked("stud_coe_chk") ? "checked" : ""}`}></span>
            <span>Confirmation of Enrollment (CoE) copy verified</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("stud_fee_chk")}>
            <span className={`box ${isChecked("stud_fee_chk") ? "checked" : ""}`}></span>
            <span>First semester tuition fees successfully receipted</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("stud_fund_chk")}>
            <span className={`box ${isChecked("stud_fund_chk") ? "checked" : ""}`}></span>
            <span>Proof of living cost funds ($20,000 NZD/yr) certified</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("stud_ins_chk")}>
            <span className={`box ${isChecked("stud_ins_chk") ? "checked" : ""}`}></span>
            <span>Comprehensive Student Medical Insurance active</span>
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-black pt-4 flex justify-between">
        <div className="w-2/3">
          <span className="text-[10px] block font-bold">STUDENT APPLICANT DECLARATION</span>
          <div className="line w-full min-h-[30px] border-b border-slate-400 mt-2"></div>
          <span className="text-[9px] text-slate-500 block mt-1">I understand my visa does not guarantee full-time work and is subject to study attendance requirements.</span>
        </div>
        <div className="w-1/4">
          <span className="text-[10px] block font-bold">DATE OF SIGNATURE</span>
          <div className="line w-full min-h-[30px] border-b border-slate-400 mt-2 text-center font-mono text-xs pt-3">
            {data.dob ? "10/07/2026" : ""}
          </div>
        </div>
      </div>

      <div className="footer-text flex justify-between mt-12 text-[8px] text-slate-400 font-sans uppercase">
        <span>Education Immigration Authority SVE-404</span>
        <span>Registered Student Permit Document</span>
        <span>Page 1 of 1</span>
      </div>
    </div>
  );
}
