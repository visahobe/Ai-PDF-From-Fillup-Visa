import React from "react";
import { VisaFormData } from "../../types";

interface FormProps {
  data: VisaFormData;
  toggleCheck: (id: string) => void;
  isChecked: (id: string, autoCondition?: boolean) => boolean;
  formatVal: (val?: string) => string;
}

export default function WorkPermitForm({ data, toggleCheck, isChecked, formatVal }: FormProps) {
  return (
    <div className="page" id="work-permit-page">
      <div className="flex justify-between border-b-2 border-black pb-3 items-center">
        <div>
          <div className="brand-blue font-bold text-2xl tracking-tight">DEPARTMENT OF LABOR & ECONOMIC SECURITY</div>
          <div className="text-xl font-bold text-slate-800">WORK PERMIT REGISTRATION</div>
          <div className="text-xs text-slate-500 mt-1">Form WPR-202 | Foreign Employer Sponsorship Clearance</div>
        </div>
        <div className="flex gap-3 shrink-0 items-center">
          <div className="border border-dashed border-red-400 bg-slate-50 p-1 w-20 h-24 flex flex-col items-center justify-center text-center relative rounded overflow-hidden">
            {data.passportPhoto ? (
              <img src={data.passportPhoto} alt="Passport photo slot" className="w-full h-full object-cover" />
            ) : (
              <div className="text-[7px] text-slate-400 leading-tight">Attach<br />35x45mm<br />Photo</div>
            )}
          </div>
          <div className="border border-red-500 p-2 text-center bg-red-50/50 w-44 shrink-0 rounded">
            <div className="font-bold text-xs text-red-600">SPONSOR MATCH AUDIT</div>
            <div className="text-[10px] mt-1 text-slate-600 font-mono">CODE: {data.empNzbn ? "NZ-" + data.empNzbn.substring(0,6) : "PENDING"}</div>
            <div className="text-[10px] mt-0.5 text-slate-500">Status: <span className="text-emerald-600 font-bold">READY</span></div>
          </div>
        </div>
      </div>

      <div className="section-bar bg-zinc-900 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section A | Sponsored Worker Identity (Passport Swiped)
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Family/Surname:</span>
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
          <span className="text-xs font-bold text-slate-700 block">Gender Designation:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.gender)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Passport Number:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passNum)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Passport Issuing Nationality:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passCountry)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Passport Expiration Date:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passExp)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-zinc-900 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section B | Sponsoring Employer Profile
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Corporate Sponsoring Name:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.empName)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">NZ Business Number / Registry ID:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.empNzbn)}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <span className="text-xs font-bold text-slate-700 block">Physical Corporate Address:</span>
        <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
          {formatVal(data.empAddress)}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Sponsor Telephone Contact:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.empPhone)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Sponsor Authorized Email:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.empEmail)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-zinc-900 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section C | Proposed Employment Specification
      </div>

      <div className="grid grid-cols-3 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Designated Job Title:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.jobTitle)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Required Permit Category:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.work_permitType)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Contract Duration:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.work_contractDuration)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Proposed Base Monthly Salary (NZD / USD):</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.work_monthlySalary)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">ANZSCO / Occupational Code:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.anzsco)}
          </div>
        </div>
      </div>

      <div className="mt-4 border border-zinc-300 p-3 bg-zinc-50 rounded">
        <div className="font-bold text-xs text-zinc-800">Employer Sponsor Warranties:</div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("wp_wage_chk")}>
            <span className={`box ${isChecked("wp_wage_chk") ? "checked" : ""}`}></span>
            <span>Salary matches regional market rate thresholds</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("wp_contract_chk")}>
            <span className={`box ${isChecked("wp_contract_chk") ? "checked" : ""}`}></span>
            <span>Genuine full-time employment contract is certified</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("wp_health_chk")}>
            <span className={`box ${isChecked("wp_health_chk") ? "checked" : ""}`}></span>
            <span>Medical insurance coverage offered for stay duration</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("wp_tax_chk")}>
            <span className={`box ${isChecked("wp_tax_chk") ? "checked" : ""}`}></span>
            <span>Corporate tax clearance certificate uploaded</span>
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-black pt-4 flex justify-between">
        <div className="w-1-2">
          <span className="text-[10px] block font-bold">SPONSOR CORPORATE SIGNATURE</span>
          <div className="line w-4/5 min-h-[25px] border-b border-slate-400 mt-2"></div>
          <span className="text-[9px] text-slate-500 block mt-1">Signed by Authorized HR Representative</span>
        </div>
        <div className="w-1-2 text-right">
          <span className="text-[10px] block font-bold">STATE LABOUR CLEARANCE SEAL</span>
          <div className="inline-block border-2 border-red-500 rounded p-1 text-[10px] font-bold text-red-500 mt-2 rotate-2 uppercase font-mono tracking-widest">
            CLEARANCE GRANTED
          </div>
        </div>
      </div>

      <div className="footer-text flex justify-between mt-12 text-[8px] text-slate-400 font-sans uppercase">
        <span>Labor Clearance System WPR-202</span>
        <span>Registered Document</span>
        <span>CONFIDENTIAL SECURITY REPORT</span>
      </div>
    </div>
  );
}
