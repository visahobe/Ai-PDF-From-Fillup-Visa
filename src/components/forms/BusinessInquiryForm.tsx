import React from "react";
import { VisaFormData } from "../../types";

interface FormProps {
  data: VisaFormData;
  toggleCheck: (id: string) => void;
  isChecked: (id: string, autoCondition?: boolean) => boolean;
  formatVal: (val?: string) => string;
}

export default function BusinessInquiryForm({ data, toggleCheck, isChecked, formatVal }: FormProps) {
  return (
    <div className="page" id="business-inquiry-page">
      <div className="flex justify-between border-b-2 border-black pb-3 items-center">
        <div>
          <div className="brand-blue font-bold text-2xl tracking-tight">MINISTRY OF BUSINESS & COMMERCE</div>
          <div className="text-xl font-bold text-slate-800">BUSINESS & INVESTMENT INQUIRY PORTFOLIO</div>
          <div className="text-xs text-slate-500 mt-1">Form BVI-505 | Corporate Officer and Commercial Visa Evaluation</div>
        </div>
        <div className="flex gap-3 shrink-0 items-center">
          <div className="border border-dashed border-emerald-400 bg-slate-50 p-1 w-20 h-24 flex flex-col items-center justify-center text-center relative rounded overflow-hidden">
            {data.passportPhoto ? (
              <img src={data.passportPhoto} alt="Passport photo slot" className="w-full h-full object-cover" />
            ) : (
              <div className="text-[7px] text-slate-400 leading-tight">Attach<br />35x45mm<br />Photo</div>
            )}
          </div>
          <div className="border border-emerald-500 p-2 text-center bg-emerald-50/50 w-44 shrink-0 rounded">
            <div className="font-bold text-xs text-emerald-800">INVESTOR SCREENING</div>
            <div className="text-[10px] mt-1 text-slate-600 font-mono">BVI-REG: {data.business_companyRegNo ? data.business_companyRegNo.substring(0,6) : "PENDING"}</div>
            <div className="text-[10px] mt-0.5 text-slate-500">Tier: <span className="text-emerald-600 font-bold">PREMIUM</span></div>
          </div>
        </div>
      </div>

      <div className="section-bar bg-emerald-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section 1 | Executive Representative Identification (OCR Scanned)
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Executive Representative Surname:</span>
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
          <span className="text-xs font-bold text-slate-700 block">Passport Number:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passNum)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Representative Nationality:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passCountry)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-emerald-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section 2 | Enterprise Information & Corporate Standing
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Corporate Sponsoring Organization Name:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.empName || "Not Provided")}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Trade Register / Business License ID:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.business_companyRegNo)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Company Registration Country/Jurisdiction:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.country)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Corporate Contact Telephone:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.empPhone || data.phone)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-emerald-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section 3 | Investment Capital & Visit Objectives
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Planned Capital Investment Budget (USD/NZD):</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.business_investmentBudget)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Primary Commercial Trip Objective:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.business_tripPurpose)}
          </div>
        </div>
      </div>

      <div className="mt-4 border border-emerald-300 p-3 bg-emerald-50/30 rounded">
        <div className="font-bold text-xs text-emerald-900 font-sans">Business Traveler Vetting:</div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("bus_reg_chk")}>
            <span className={`box ${isChecked("bus_reg_chk") ? "checked" : ""}`}></span>
            <span>Proof of Active Business Registration verified</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("bus_letter_chk")}>
            <span className={`box ${isChecked("bus_letter_chk") ? "checked" : ""}`}></span>
            <span>Corporate invitation letter from local partner attached</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("bus_tax_chk")}>
            <span className={`box ${isChecked("bus_tax_chk") ? "checked" : ""}`}></span>
            <span>Last 2 quarters tax audit statement enclosed</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("bus_fund_chk")}>
            <span className={`box ${isChecked("bus_fund_chk") ? "checked" : ""}`}></span>
            <span>Corporate bank accounts verified for travel cover</span>
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-black pt-4 flex justify-between">
        <div className="w-1/2">
          <span className="text-[10px] block font-bold">OFFICER SIGNATURE & SEAL</span>
          <div className="line w-3/4 min-h-[25px] border-b border-slate-400 mt-2"></div>
          <span className="text-[9px] text-slate-500 block mt-1">Authorized Business Representative Signature</span>
        </div>
        <div className="w-1/2 text-right">
          <span className="text-[10px] block font-bold">MINISTRY CHANCELLERY REGISTRATION</span>
          <div className="inline-block border-2 border-emerald-600 rounded p-1 text-[10px] font-bold text-emerald-600 mt-2 rotate-1 uppercase font-mono tracking-widest">
            CHANCELLERY AUDITED
          </div>
        </div>
      </div>

      <div className="footer-text flex justify-between mt-12 text-[8px] text-slate-400 font-sans uppercase">
        <span>Business Development Board BVI-505</span>
        <span>Corporate Verified Portfolio</span>
        <span>CONFIDENTIAL SYSTEM FILE</span>
      </div>
    </div>
  );
}
