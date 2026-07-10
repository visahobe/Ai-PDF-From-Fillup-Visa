import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import InzFormPreview from "./components/InzFormPreview";
import CountryDashboard from "./components/CountryDashboard";
import { VisaFormData, SelectedFormType, INITIAL_FORM_DATA } from "./types";
import { Info, Sparkles } from "lucide-react";

export default function App() {
  const [data, setData] = useState<VisaFormData>(() => {
    try {
      const saved = localStorage.getItem("visahobe_form_data");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Error reading from localStorage:", e);
    }
    return INITIAL_FORM_DATA;
  });

  const [selectedForm, setSelectedForm] = useState<SelectedFormType>(() => {
    try {
      const saved = localStorage.getItem("visahobe_selected_form");
      if (saved) {
        return saved as SelectedFormType;
      }
    } catch (e) {
      console.error("Error reading selectedForm from localStorage:", e);
    }
    return "inz_1015";
  });

  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);

  // Auto-save changes to localStorage
  useEffect(() => {
    localStorage.setItem("visahobe_form_data", JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    localStorage.setItem("visahobe_selected_form", selectedForm);
  }, [selectedForm]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 4000);
  };

  const handleDataChange = (newData: Partial<VisaFormData>) => {
    setData((prev) => ({
      ...prev,
      ...newData,
    }));
  };

  const handleClear = () => {
    setData(INITIAL_FORM_DATA);
    localStorage.removeItem("visahobe_form_data");
    triggerToast("All form and workspace data cleared successfully.");
  };

  const handleLoadDemo = (overrideData?: Partial<VisaFormData>) => {
    const demoData: VisaFormData = {
      family: "HOSSAIN",
      given: "MD RAKIBUL",
      dob: "15 08 1995",
      gender: "Male",
      city: "DHAKA",
      country: "BANGLADESH",
      passNum: "EA0512345",
      passCountry: "BANGLADESH",
      passExp: "20 12 2030",
      address: "12/A GREEN ROAD, DHAKA 1205",
      phone: "+880 1712-345678",
      email: "rakibul.hossain@example.com",
      
      empName: "APEX MECHANICAL SERVICES LTD",
      empAddress: "14 CUSTOMHOUSE QUAY, WELLINGTON 6011, NEW ZEALAND",
      empNzbn: "9429037123456",
      empPhone: "+64 4-472 1234",
      empEmail: "hr@apexmechanical.co.nz",
      jobTitle: "HEAVY DIESEL MECHANIC",
      anzsco: "321212",

      client_destinationCountry: "NEW ZEALAND",
      client_travelPurpose: "EMPLOYMENT & TOURISM",
      client_stayDuration: "2 YEARS",

      work_permitType: "ACCREDITED EMPLOYER WORK VISA",
      work_contractDuration: "24 MONTHS",
      work_monthlySalary: "5,800 NZD",

      assess_educationLevel: "BACHELOR OF MECHANICAL ENGINEERING",
      assess_experienceYears: "5",
      assess_englishScore: "7.5",
      assess_targetCountry: "NEW ZEALAND",
      assess_fundsAvailable: "12,500 NZD",

      student_intendedCourse: "POSTGRADUATE DIPLOMA IN ENGINEERING",
      student_universityOffer: "UNIVERSITY OF AUCKLAND (OFFER NO: 2026-UA-4892)",
      student_academicBackground: "B.SC. IN MECHANICAL ENGINEERING (GPA: 3.8/4.0)",
      student_financialSponsor: "FAMILY SPONSORSHIP - CERTIFIED BANK GUARANTEE",

      business_companyRegNo: "NZ-CO-942903712",
      business_investmentBudget: "250,000 NZD",
      business_tripPurpose: "JOINT VENTURE PARTNERSHIP ESTABLISHMENT",

      appt_date: "18 07 2026",
      appt_location: "VAC DHAKA (SOCIETY FOR IMMIGRATION)",
      appt_time: "10:30 AM",
      appt_type: "BIOMETRIC ENROLLMENT & INTERVIEW",

      doc_passportName: "passport_bio_page_md_rakibul.png",
      doc_photoName: "biometric_photo_hossain.jpg",
      doc_jobOfferName: "official_offer_apex_mechanical.pdf",
      doc_medicalName: "medical_clearance_certified_nz.pdf",

      recruit_skills: "DIESEL ENGINES, HYDRAULICS, TURBOCHARGERS, SYSTEM DIAGNOSTICS",
      recruit_certifications: "CATERPILLAR CERTIFIED MECHANIC, FIRST AID LEVEL 2",
      recruit_expectedSalary: "72,000 NZD / ANNUM",

      demand_vacanciesCount: "3",
      demand_hourlyWage: "34.50 NZD",
      demand_experienceRequired: "3+ YEARS IN HEAVY DIESEL MAINTENANCE",

      contact_subject: "ACCREDITED WORK VISA APPLICATION INQUIRY",
      contact_message: "Dear Visa Advisory Team,\n\nI have successfully uploaded my passport bio-data and verified all field coordinates via the OCR engine. I would like to double check if my mechanical work experience duration meets the NZ immigration skill level 3 classification under ANZSCO 321212.\n\nThank you,\nMd Rakibul Hossain",
      contact_urgency: "Urgent Support Request",
      passportPhoto: "",
      ...(overrideData || {})
    };
    setData(demoData);
  };

  return (
    <div className="workspace flex h-screen overflow-hidden">
      {/* Sidebar - Control Editor Panel */}
      <Sidebar 
        data={data} 
        selectedForm={selectedForm}
        onFormChange={setSelectedForm}
        onChange={handleDataChange} 
        onClear={handleClear} 
        onLoadDemo={handleLoadDemo} 
        showToast={triggerToast}
      />

      {/* Main Panel - Split into Sticky Country Hub + Scrollable Form Sheets */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <CountryDashboard 
          data={data} 
          selectedForm={selectedForm} 
          onSelectForm={setSelectedForm} 
          showToast={triggerToast}
        />
        <InzFormPreview data={data} selectedForm={selectedForm} />
      </div>

      {/* Floating System Status HUD */}
      <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm border border-slate-200 shadow-md rounded-lg p-3 z-50 text-[11px] text-slate-600 max-w-xs font-sans pointer-events-none md:block hidden">
        <div className="flex items-start gap-2">
          <Info size={14} className="text-[#003B73] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block text-slate-800">Dynamic Workspace HUD</span>
            <span>All entries sync reactively. Use the left panel to scan a passport or edit fields. Checkboxes on the right are fully clickable for easy manual adjustments.</span>
          </div>
        </div>
      </div>

      {/* Toast Notification HUD */}
      <div className={`toast ${showToast ? "show" : ""}`}>
        <Sparkles size={16} className="text-amber-300" />
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
