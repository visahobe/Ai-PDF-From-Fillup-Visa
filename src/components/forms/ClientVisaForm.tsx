import React from "react";
import { VisaFormData } from "../../types";

interface FormProps {
  data: VisaFormData;
  toggleCheck: (id: string) => void;
  isChecked: (id: string, autoCondition?: boolean) => boolean;
  formatVal: (val?: string) => string;
}

export default function ClientVisaForm({ data, toggleCheck, isChecked, formatVal }: FormProps) {
  return (
    <div className="page" id="client-visa-page">
      <div className="flex justify-between border-b-2 border-black pb-3 items-center">
        <div>
          <div className="brand-blue font-bold text-2xl tracking-tight">DEPARTMENT OF IMMIGRATION & AFFAIRS</div>
          <div className="text-xl font-bold text-slate-800">CLIENT VISA APPLICATION</div>
          <div className="text-xs text-slate-500 mt-1">Form CVA-101 | Tourist, Transit, and Short Stay Permits</div>
        </div>
        <div className="flex gap-3 shrink-0 items-center">
          <div className="border border-dashed border-slate-400 bg-slate-50 p-1 w-20 h-24 flex flex-col items-center justify-center text-center relative rounded overflow-hidden">
            {data.passportPhoto ? (
              <img src={data.passportPhoto} alt="Passport photo slot" className="w-full h-full object-cover" />
            ) : (
              <div className="text-[7px] text-slate-400 leading-tight">Attach<br />35x45mm<br />Photo</div>
            )}
          </div>
          <div className="border border-black p-2 text-center bg-slate-50 w-44 shrink-0">
            <div className="font-bold text-xs brand-blue">OFFICIAL ENTRY SECTOR</div>
            <div className="text-[10px] mt-1 text-slate-500">File ID: <span className="line w-20"></span></div>
            <div className="text-[10px] mt-1 text-slate-500">Stamp/Date: <span className="line w-20"></span></div>
          </div>
        </div>
      </div>

      <div className="section-bar bg-slate-800 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section 1 | Client Identity Details (Extracted from Passport OCR)
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Family / Last Name:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.family)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Given / First Name(s):</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.given)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Date of Birth:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.dob)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Gender:</span>
          <div className="mt-1 flex items-center">
            <span className={`box cursor-pointer ${data.gender === "Male" ? "checked" : ""}`}></span>
            <span className="text-xs mr-4">M</span>
            <span className={`box cursor-pointer ${data.gender === "Female" ? "checked" : ""}`}></span>
            <span className="text-xs">F</span>
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Place of Birth (City/Town):</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.city)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Country of Birth:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.country)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Current Nationality:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passCountry)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-slate-800 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section 2 | Passport & Travel Credentials
      </div>

      <div className="grid grid-cols-3 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Passport Number:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passNum)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Issuing Authority / Country:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passCountry)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Expiration Date:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.passExp)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-slate-800 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section 3 | Contact and Address Specifics
      </div>

      <div className="mt-2">
        <span className="text-xs font-bold text-slate-700 block">Permanent Residential Address:</span>
        <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
          {formatVal(data.address)}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Mobile Telephone Number:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.phone)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Email Address:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.email)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-slate-800 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section 4 | Requested Travel Blueprint
      </div>

      <div className="grid grid-cols-3 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Destination Country:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.client_destinationCountry)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Planned Stay Duration:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.client_stayDuration)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Primary Travel Purpose:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.client_travelPurpose)}
          </div>
        </div>
      </div>

      <div className="mt-4 border border-dashed border-slate-300 p-3 bg-slate-50 rounded">
        <div className="font-bold text-xs text-slate-800">Form Requirements Check:</div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("cva_photo_chk")}>
            <span className={`box ${isChecked("cva_photo_chk") ? "checked" : ""}`}></span>
            <span>Two recent biometric colour photos attached</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("cva_mrz_chk")}>
            <span className={`box ${isChecked("cva_mrz_chk", !!data.passNum) ? "checked" : ""}`}></span>
            <span>Passport bio-data page scanned & verified</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("cva_funds_chk")}>
            <span className={`box ${isChecked("cva_funds_chk") ? "checked" : ""}`}></span>
            <span>Proof of financial self-sufficiency attached</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("cva_itinerary_chk")}>
            <span className={`box ${isChecked("cva_itinerary_chk") ? "checked" : ""}`}></span>
            <span>Confirmed flight booking copy enclosed</span>
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-black pt-4">
        <div className="flex justify-between">
          <div className="w-2/3">
            <span className="text-[10px] block font-bold">CLIENT SIGNATURE CERTIFICATION</span>
            <div className="line w-full min-h-[30px] border-b border-slate-400 mt-2"></div>
            <span className="text-[9px] text-slate-500 block mt-1">I declare that all particulars entered are complete and authentic.</span>
          </div>
          <div className="w-1/4">
            <span className="text-[10px] block font-bold">DATE OF SIGNATURE</span>
            <div className="line w-full min-h-[30px] border-b border-slate-400 mt-2 text-center font-mono text-xs pt-3">
              {data.dob ? "10/07/2026" : ""}
            </div>
            <span className="text-[9px] text-slate-500 block mt-1 text-center">DD/MM/YYYY</span>
          </div>
        </div>
      </div>

      <div className="footer-text flex justify-between mt-12 text-[8px] text-slate-400 font-sans uppercase">
        <span>VisaHOBe Pte. Ltd. Form Automated Assistant</span>
        <span>Page 1 of 1</span>
        <span>CVA-101-REV2026</span>
      </div>
    </div>
  );
}
