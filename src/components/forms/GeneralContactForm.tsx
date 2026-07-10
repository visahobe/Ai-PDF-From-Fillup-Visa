import React from "react";
import { VisaFormData } from "../../types";

interface FormProps {
  data: VisaFormData;
  toggleCheck: (id: string) => void;
  isChecked: (id: string, autoCondition?: boolean) => boolean;
  formatVal: (val?: string) => string;
}

export default function GeneralContactForm({ data, toggleCheck, isChecked, formatVal }: FormProps) {
  return (
    <div className="page" id="general-contact-page">
      <div className="flex justify-between border-b-2 border-black pb-3">
        <div>
          <div className="brand-blue font-bold text-2xl tracking-tight">IMMIGRATION SUPPORT & HELP DESK</div>
          <div className="text-xl font-bold text-slate-800">GENERAL CONTACT & EMERGENCY APPEAL INQUIRY</div>
          <div className="text-xs text-slate-500 mt-1">Form GCF-100 | Advisor Inquiry, Ticket Raising & Priority Support</div>
        </div>
        <div className="border border-red-500 p-2 text-center bg-red-50/50 w-44 shrink-0 rounded flex flex-col justify-center items-center">
          <div className="font-bold text-xs text-red-700">TICKET PRIORITY</div>
          <div className="text-sm font-mono mt-1 font-black text-red-600 uppercase tracking-widest">
            {data.contact_urgency ? data.contact_urgency.toUpperCase() : "NORMAL"}
          </div>
          <div className="text-[10px] mt-0.5 text-slate-500">Routing: <span className="text-red-600 font-bold">EXPRESS ROUTE</span></div>
        </div>
      </div>

      <div className="section-bar bg-zinc-900 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section A | Inquirer Profile Identity (Synced from Passport Scan)
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Inquirer Full Name:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.given && data.family ? `${data.given} ${data.family}` : "")}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Passport Number / Applicant ID:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passNum)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Personal Email:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1 text-xs">
            {data.email}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Contact Telephone:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.phone)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-zinc-900 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section B | Support Request / Urgent Appeal Message
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Inquiry / Case Subject:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.contact_subject)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Inquiry Urgency Class:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.contact_urgency)}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <span className="text-xs font-bold text-slate-700 block">Detailed Appeal or Message Body:</span>
        <div className="border border-slate-300 p-2.5 rounded bg-amber-50/20 font-mono text-xs mt-1 text-slate-800 leading-relaxed min-h-[140px] whitespace-pre-wrap">
          {data.contact_message || "No detailed message entered yet. Write in the sidebar input box to update immediately."}
        </div>
      </div>

      <div className="mt-4 border border-zinc-200 p-3 bg-zinc-50 rounded">
        <div className="font-bold text-xs text-zinc-800">Support Despatch Parameters:</div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("gcf_privacy_chk")}>
            <span className={`box ${isChecked("gcf_privacy_chk") ? "checked" : ""}`}></span>
            <span>I authorize advisors to review my passport bio-data copy</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("gcf_callback_chk")}>
            <span className={`box ${isChecked("gcf_callback_chk") ? "checked" : ""}`}></span>
            <span>Request voice call-back on mobile contact if urgent</span>
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-black pt-4 flex justify-between items-center">
        <div>
          <span className="text-[10px] block font-bold">SUBMITTER CERTIFICATION</span>
          <div className="line w-64 min-h-[25px] border-b border-slate-400 mt-2"></div>
        </div>
        <div className="border border-red-500 rounded p-1.5 text-[10px] bg-red-50 font-bold font-mono text-red-500 uppercase tracking-widest">
          GCF TICKET ACTIVE
        </div>
      </div>

      <div className="footer-text flex justify-between mt-12 text-[8px] text-slate-400 font-sans uppercase">
        <span>Immigration Help System GCF-100</span>
        <span>Secure OCR Advisory Ticket</span>
        <span>Page 1 of 1</span>
      </div>
    </div>
  );
}
