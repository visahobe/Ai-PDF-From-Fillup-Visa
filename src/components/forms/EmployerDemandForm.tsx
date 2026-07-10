import React from "react";
import { VisaFormData } from "../../types";

interface FormProps {
  data: VisaFormData;
  toggleCheck: (id: string) => void;
  isChecked: (id: string, autoCondition?: boolean) => boolean;
  formatVal: (val?: string) => string;
}

export default function EmployerDemandForm({ data, toggleCheck, isChecked, formatVal }: FormProps) {
  return (
    <div className="page" id="employer-demand-page">
      <div className="flex justify-between border-b-2 border-black pb-3">
        <div>
          <div className="brand-blue font-bold text-2xl tracking-tight">NATIONAL LABOR MARKET CLEARANCE PORTAL</div>
          <div className="text-xl font-bold text-slate-800">EMPLOYER RECRUITMENT DEMAND SYSTEM</div>
          <div className="text-xs text-slate-500 mt-1">Form EDF-909 | Foreign Labor Vacancy & Wage Offering Registration</div>
        </div>
        <div className="border border-indigo-600 p-2 text-center bg-indigo-50/50 w-44 shrink-0 rounded flex flex-col justify-center items-center">
          <div className="font-bold text-xs text-indigo-800">DEMAND REGISTRY</div>
          <div className="text-[10px] mt-1 font-mono text-slate-600">EDF-REG: {data.empNzbn ? data.empNzbn.substring(0,6) : "PENDING"}</div>
          <div className="text-[10px] mt-0.5 text-indigo-600 font-bold">READY TO DEPLOY</div>
        </div>
      </div>

      <div className="section-bar bg-indigo-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section A | Employer Corporate Profile (Linked to NZBN)
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Employer Corporate Name:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.empName)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">NZ Business Number / License Number:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.empNzbn)}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <span className="text-xs font-bold text-slate-700 block">Corporate Head Office Address:</span>
        <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
          {formatVal(data.empAddress)}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Contact Corporate Phone:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.empPhone)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Authorized HR Email Address:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.empEmail)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-indigo-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section B | Requested Vacancies & Job Specifics
      </div>

      <div className="grid grid-cols-3 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Designated Job Title:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.jobTitle)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Total Active Vacancies:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1 text-center font-bold">
            {formatVal(data.demand_vacanciesCount)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Proposed Hourly Wage Offered:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1 text-center font-mono text-emerald-700 font-bold">
            {formatVal(data.demand_hourlyWage)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Minimum Experience Required:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.demand_experienceRequired)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">ANZSCO Occupational Mapping Code:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.anzsco)}
          </div>
        </div>
      </div>

      <div className="mt-4 border border-indigo-200 p-3 bg-indigo-50/20 rounded">
        <div className="font-bold text-xs text-indigo-900 font-sans">Labor Compliance Verification:</div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("edf_market_chk")}>
            <span className={`box ${isChecked("edf_market_chk") ? "checked" : ""}`}></span>
            <span>Local labor advertising market test completed</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("edf_accred_chk")}>
            <span className={`box ${isChecked("edf_accred_chk") ? "checked" : ""}`}></span>
            <span>Accredited Employer Status active & certified</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("edf_dispute_chk")}>
            <span className={`box ${isChecked("edf_dispute_chk") ? "checked" : ""}`}></span>
            <span>Certified free of labor dispute or investigation</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("edf_wage_chk")}>
            <span className={`box ${isChecked("edf_wage_chk") ? "checked" : ""}`}></span>
            <span>Wage meets or exceeds national median threshold</span>
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-black pt-4 flex justify-between items-center">
        <div>
          <span className="text-[10px] block font-bold">SPONSORING HR DIRECTOR SIGNATURE</span>
          <div className="line w-64 min-h-[25px] border-b border-slate-400 mt-2"></div>
        </div>
        <div className="border border-indigo-500 rounded p-1 text-[10px] bg-indigo-50 font-bold font-mono text-indigo-700 rotate-1 uppercase tracking-widest">
          LABOUR PORTAL FILED
        </div>
      </div>

      <div className="footer-text flex justify-between mt-12 text-[8px] text-slate-400 font-sans uppercase">
        <span>Sponsor Recruitment Department EDF-909</span>
        <span>Secure Employer Certification</span>
        <span>Page 1 of 1</span>
      </div>
    </div>
  );
}
