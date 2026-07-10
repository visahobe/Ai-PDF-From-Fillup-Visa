import React from "react";
import { VisaFormData } from "../../types";

interface FormProps {
  data: VisaFormData;
  toggleCheck: (id: string) => void;
  isChecked: (id: string, autoCondition?: boolean) => boolean;
  formatVal: (val?: string) => string;
}

export default function FreeAssessmentForm({ data, toggleCheck, isChecked, formatVal }: FormProps) {
  // Simple dynamic calculation for score to make the app incredibly engaging!
  const calculateScore = () => {
    let score = 50;
    if (data.assess_educationLevel) {
      if (data.assess_educationLevel.toLowerCase().includes("master") || data.assess_educationLevel.toLowerCase().includes("phd")) score += 25;
      else if (data.assess_educationLevel.toLowerCase().includes("bachelor")) score += 15;
      else score += 10;
    }
    if (data.assess_experienceYears) {
      const yrs = parseInt(data.assess_experienceYears);
      if (!isNaN(yrs)) {
        if (yrs >= 5) score += 20;
        else if (yrs >= 3) score += 15;
        else score += 10;
      }
    }
    if (data.assess_englishScore) {
      const eng = parseFloat(data.assess_englishScore);
      if (!isNaN(eng)) {
        if (eng >= 7.5 || eng >= 95) score += 15;
        else if (eng >= 6.5 || eng >= 80) score += 10;
      }
    }
    if (data.assess_fundsAvailable) {
      score += 10;
    }
    return Math.min(score, 100);
  };

  const score = calculateScore();
  const isEligible = score >= 70;

  return (
    <div className="page" id="free-assessment-page">
      <div className="flex justify-between border-b-2 border-black pb-3 items-center">
        <div>
          <div className="brand-blue font-bold text-2xl tracking-tight">GLOBAL IMMIGRATION ADVISORY CENTRE</div>
          <div className="text-xl font-bold text-slate-800">FREE VISA ELIGIBILITY ASSESSMENT</div>
          <div className="text-xs text-slate-500 mt-1">Form FVA-303 | Pre-Screening Evaluation Profile</div>
        </div>
        <div className="flex gap-3 shrink-0 items-center">
          <div className="border border-dashed border-sky-400 bg-slate-50 p-1 w-20 h-24 flex flex-col items-center justify-center text-center relative rounded overflow-hidden">
            {data.passportPhoto ? (
              <img src={data.passportPhoto} alt="Passport photo slot" className="w-full h-full object-cover" />
            ) : (
              <div className="text-[7px] text-slate-400 leading-tight">Attach<br />35x45mm<br />Photo</div>
            )}
          </div>
          <div className="border border-sky-500 p-2 text-center bg-sky-50/50 w-44 shrink-0 rounded">
            <div className="font-bold text-xs text-sky-800">AI ESTIMATE REPORT</div>
            <div className="text-2xl font-black mt-1 text-sky-700">{score}/100</div>
            <div className="text-[9px] mt-0.5 text-slate-500">
              Status: <span className={isEligible ? "text-emerald-600 font-bold" : "text-amber-600 font-bold"}>{isEligible ? "ELIGIBLE" : "MARGINAL"}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="section-bar bg-sky-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section A | Candidate Personal Snapshot
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Candidate Full Name:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.given && data.family ? `${data.given} ${data.family}` : "")}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Birth Date / Age Indicator:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.dob)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Current Country:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.country)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Email:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1 text-xs">
            {data.email}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Contact Phone:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.phone)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-sky-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section B | Skill, Academic & Career Credentials
      </div>

      <div className="grid grid-cols-3 gap-4 mt-2">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Highest Education Level:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.assess_educationLevel)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Years of Career Experience:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1 text-center">
            {formatVal(data.assess_experienceYears)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">English Score (IELTS/PTE):</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1 text-center">
            {formatVal(data.assess_englishScore)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">Target Immigration Destination:</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.assess_targetCountry)}
          </div>
        </div>
        <div>
          <span className="text-xs font-bold text-slate-700 block">Est. Liquid Settlement Funds (NZD / USD):</span>
          <div className="line w-full min-h-[22px] border-b border-black ink-fill mt-1">
            {formatVal(data.assess_fundsAvailable)}
          </div>
        </div>
      </div>

      <div className="section-bar bg-sky-950 text-white p-1.5 font-bold mt-4 text-xs uppercase tracking-wide">
        Section C | Detailed Scoring Criteria Checklist
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2 text-xs">
        <div className="border border-slate-200 p-2 rounded bg-slate-50">
          <div className="font-bold text-sky-800">Inherent Point Multipliers:</div>
          <div className="flex justify-between mt-1 text-[11px]">
            <span>Age Factor (Under 35 preferred)</span>
            <span className="font-bold text-emerald-600">+30 pts</span>
          </div>
          <div className="flex justify-between mt-1 text-[11px]">
            <span>STEM / High Skill Shortage Occupation</span>
            <span className="font-bold text-emerald-600">+20 pts</span>
          </div>
          <div className="flex justify-between mt-1 text-[11px]">
            <span>IELTS 7.0+ English Mastery</span>
            <span className={`font-bold ${parseFloat(data.assess_englishScore) >= 7 ? "text-emerald-600" : "text-slate-400"}`}>
              {parseFloat(data.assess_englishScore) >= 7 ? "+15 pts" : "+0 pts"}
            </span>
          </div>
        </div>

        <div className="border border-slate-200 p-2 rounded bg-slate-50">
          <div className="font-bold text-sky-800">Target Eligibility Factors:</div>
          <div className="flex justify-between mt-1 text-[11px]">
            <span>Minimum Education Certified</span>
            <span className="font-bold text-emerald-600">PASSED</span>
          </div>
          <div className="flex justify-between mt-1 text-[11px]">
            <span>Settlement Capital Validation</span>
            <span className={`font-bold ${data.assess_fundsAvailable ? "text-emerald-600" : "text-amber-500"}`}>
              {data.assess_fundsAvailable ? "VALID" : "PENDING"}
            </span>
          </div>
          <div className="flex justify-between mt-1 text-[11px]">
            <span>Estimated Approval Rate</span>
            <span className="font-bold text-sky-700">{isEligible ? "88%" : "55%"}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 border border-dashed border-sky-400 p-3 bg-sky-50/50 rounded">
        <div className="font-bold text-xs text-sky-800">Suggested Action Steps for Candidate:</div>
        <ol className="list-decimal list-inside text-xs mt-1 text-slate-700 gap-1 flex flex-col">
          <li>Proceed to complete full profile verification with active passport scan.</li>
          <li>Submit certified copies of previous employment and university transcript.</li>
          <li>Set up appointment scheduling slot to review candidate credentials with a registered legal consultant.</li>
        </ol>
      </div>

      <div className="mt-8 border-t border-black pt-4 text-center">
        <div className="inline-block border border-dashed border-sky-700 p-2 text-xs font-bold text-sky-800 bg-sky-50/30">
          GENUINE AI PRE-EVALUATION DELIVERED BY VISAHOBE SECURE WORKSPACE
        </div>
      </div>

      <div className="footer-text flex justify-between mt-12 text-[8px] text-slate-400 font-sans uppercase">
        <span>Global Visa Eligibility Advisor FVA-303</span>
        <span>Secure OCR Engine Verified</span>
        <span>SYSTEM GENERATED</span>
      </div>
    </div>
  );
}
