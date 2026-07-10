import React from "react";
import { VisaFormData } from "../../types";

interface FormProps {
  data: VisaFormData;
  toggleCheck: (id: string) => void;
  isChecked: (id: string, autoCondition?: boolean) => boolean;
  formatVal: (val?: string) => string;
}

export default function AppointmentBookingForm({ data, toggleCheck, isChecked, formatVal }: FormProps) {
  return (
    <div className="page" id="appointment-booking-page">
      <div className="flex justify-between border-b-2 border-black pb-3">
        <div>
          <div className="brand-blue font-bold text-2xl tracking-tight">VISA APPLICATION CENTER (VAC)</div>
          <div className="text-xl font-bold text-slate-800">APPOINTMENT SCHEDULING CONFIRMATION</div>
          <div className="text-xs text-slate-500 mt-1">Form ABF-606 | Secure Fingerprints & Interview Slot Allocation</div>
        </div>
        <div className="border border-indigo-600 p-2 text-center bg-indigo-50/50 w-44 shrink-0 rounded flex flex-col justify-center items-center">
          <div className="font-mono text-lg font-black tracking-widest text-indigo-800">VAC-RESERVED</div>
          <div className="text-[11px] font-mono text-slate-500 mt-0.5">SLOT APPROVED</div>
        </div>
      </div>

      <div className="mt-4 flex gap-4">
        <div className="w-2/3">
          <div className="section-bar bg-slate-900 text-white p-1.5 font-bold text-xs uppercase tracking-wide">
            Applicant Identity Snapshot (OCR Linked)
          </div>
          <div className="grid grid-cols-2 gap-3 mt-2">
            <div>
              <span className="text-xs font-bold text-slate-600 block">Surname:</span>
              <div className="line border-b border-black font-mono text-sm min-h-[22px] ink-fill mt-1">
                {formatVal(data.family)}
              </div>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-600 block">Given Name:</span>
              <div className="line border-b border-black font-mono text-sm min-h-[22px] ink-fill mt-1">
                {formatVal(data.given)}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <span className="text-xs font-bold text-slate-600 block">Passport Number:</span>
              <div className="line border-b border-black font-mono text-sm min-h-[22px] ink-fill mt-1">
                {formatVal(data.passNum)}
              </div>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-600 block">Mobile Contact:</span>
              <div className="line border-b border-black font-mono text-sm min-h-[22px] ink-fill mt-1">
                {formatVal(data.phone)}
              </div>
            </div>
          </div>
        </div>

        <div className="w-1/3 border-2 border-black p-3 bg-zinc-50 flex flex-col items-center justify-between">
          <div className="text-[9px] font-bold text-center text-slate-700">BIOMETRIC TICKET BARCODE</div>
          {/* Simulated beautiful visual barcode */}
          <div className="w-full flex justify-center items-center gap-0.5 h-12 bg-white px-2 border border-slate-300 mt-2">
            {[1,3,1,2,4,1,3,2,1,4,1,2,3,1,2,4,1,2,3,1,2].map((w, idx) => (
              <div
                key={idx}
                className="bg-black h-full shrink-0"
                style={{ width: `${w}px` }}
              />
            ))}
          </div>
          <span className="text-[9px] font-mono mt-1 text-slate-500">
            *ABF{data.passNum ? data.passNum.substring(0,4) : "606"}*
          </span>
        </div>
      </div>

      <div className="section-bar bg-slate-900 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section B | Appointment Date, Location & Slot Allocation
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Selected Appointment Date:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.appt_date)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Target Visa Application Center (VAC) Location:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.appt_location)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Preferred Time Slot:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.appt_time)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Biometric Service Type:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.appt_type)}
          </div>
        </div>
      </div>

      <div className="mt-4 border border-indigo-200 p-3 bg-indigo-50/20 rounded">
        <div className="font-bold text-xs text-indigo-900">Mandatory Appointment Checklist:</div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("appt_passport_chk")}>
            <span className={`box ${isChecked("appt_passport_chk") ? "checked" : ""}`}></span>
            <span>Original Physical Passport with 6+ months validity</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("appt_printout_chk")}>
            <span className={`box ${isChecked("appt_printout_chk") ? "checked" : ""}`}></span>
            <span>Printed copy of this Booking Confirmation ticket</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("appt_receipt_chk")}>
            <span className={`box ${isChecked("appt_receipt_chk") ? "checked" : ""}`}></span>
            <span>Visa submission fees payment receipt</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer text-xs" onClick={() => toggleCheck("appt_photo_chk")}>
            <span className={`box ${isChecked("appt_photo_chk") ? "checked" : ""}`}></span>
            <span>2 recent physical biometric photograph attachments</span>
          </div>
        </div>
      </div>

      <div className="mt-6 border border-amber-300 bg-amber-50/50 p-3 rounded text-xs text-amber-900 leading-relaxed">
        <strong>Important Notice:</strong> Applicants are requested to arrive at the selected Visa Application Center exactly <strong>15 minutes prior</strong> to the scheduled slot. Biometric recording (fingerprints and iris scan) will be performed. Late arrivals will forfeit the slot and require rescheduled submissions.
      </div>

      <div className="mt-8 border-t border-black pt-4 flex justify-between items-center">
        <div>
          <span className="text-[10px] block font-bold">SCHEDULING DESK CERTIFICATE</span>
          <div className="line w-64 min-h-[25px] border-b border-slate-400 mt-2"></div>
        </div>
        <div className="border border-slate-400 rounded p-1 text-[10px] bg-slate-50 font-bold font-mono text-slate-700">
          SECURE TICKET: VAC-{data.passNum ? data.passNum.substring(0,4) : "RESERVED"}
        </div>
      </div>

      <div className="footer-text flex justify-between mt-12 text-[8px] text-slate-400 font-sans uppercase">
        <span>VAC Global Booking Portal ABF-606</span>
        <span>Secure Appointment Sheet</span>
        <span>Page 1 of 1</span>
      </div>
    </div>
  );
}
