export interface VisaFormData {
  // Shared Personal / Passport details (filled by OCR)
  family: string;
  given: string;
  dob: string;
  gender: string; // 'Male' | 'Female' | ''
  city: string;
  country: string;
  passNum: string;
  passCountry: string;
  passExp: string;
  address: string;
  phone: string;
  email: string;

  // INZ 1015 Employer/Job details
  empName: string;
  empAddress: string;
  empNzbn: string;
  empPhone: string;
  empEmail: string;
  jobTitle: string;
  anzsco: string;

  // 2. Client Visa Application Form fields
  client_destinationCountry: string;
  client_travelPurpose: string;
  client_stayDuration: string;

  // 3. Work Permit Registration Form fields
  work_permitType: string;
  work_contractDuration: string;
  work_monthlySalary: string;

  // 4. Free Visa Assessment Form fields
  assess_educationLevel: string;
  assess_experienceYears: string;
  assess_englishScore: string;
  assess_targetCountry: string;
  assess_fundsAvailable: string;

  // 5. Student Visa Eligibility Form fields
  student_intendedCourse: string;
  student_universityOffer: string;
  student_academicBackground: string;
  student_financialSponsor: string;

  // 6. Business Visa Inquiry Form fields
  business_companyRegNo: string;
  business_investmentBudget: string;
  business_tripPurpose: string;

  // 7. Appointment Booking Form fields
  appt_date: string;
  appt_location: string;
  appt_time: string;
  appt_type: string;

  // 8. Document Upload Form fields (Simulated statuses/names)
  doc_passportName: string;
  doc_photoName: string;
  doc_jobOfferName: string;
  doc_medicalName: string;

  // 9. Recruitment Candidate Registration Form fields
  recruit_skills: string;
  recruit_certifications: string;
  recruit_expectedSalary: string;

  // 10. Employer Demand Form fields
  demand_vacanciesCount: string;
  demand_hourlyWage: string;
  demand_experienceRequired: string;

  // 11. General Contact Form fields
  contact_subject: string;
  contact_message: string;
  contact_urgency: string;
  passportPhoto: string; // Base64 or URL of the passport size photograph
}

export type SelectedFormType =
  | "inz_1015"
  | "client_visa"
  | "work_permit"
  | "free_assessment"
  | "student_eligibility"
  | "business_inquiry"
  | "appointment_booking"
  | "document_upload"
  | "candidate_recruitment"
  | "employer_demand"
  | "general_contact";

export interface FormMeta {
  id: SelectedFormType;
  name: string;
  category: string;
  code?: string;
  description: string;
}

export const FORMS_LIST: FormMeta[] = [
  {
    id: "inz_1015",
    name: "New Zealand Work Visa Form",
    code: "INZ 1015",
    category: "New Zealand",
    description: "Official NZ INZ 1015 Work Visa application. Live interactive 12-page high fidelity template.",
  },
  {
    id: "client_visa",
    name: "Australian Visitor Visa Form",
    code: "Form 1419",
    category: "Australia",
    description: "Official Australian Government Department of Home Affairs Form 1419 for Tourist and Short Stay permits.",
  },
  {
    id: "work_permit",
    name: "Canadian Work Permit Application",
    code: "IMM 1295",
    category: "Canada",
    description: "Official IRCC Form IMM 1295 for foreign nationals applying for work permits in Canada.",
  },
  {
    id: "free_assessment",
    name: "United States DS-160 Summary Page",
    code: "Form DS-160",
    category: "United States",
    description: "Official US Department of State Form DS-160 summary evaluation for tourist and temporary business travel.",
  },
  {
    id: "student_eligibility",
    name: "United Kingdom Student Visa Form",
    code: "UK-VI Student",
    category: "United Kingdom",
    description: "Official Home Office UK Visa & Immigration student visa application and sponsor assessment template.",
  },
  {
    id: "business_inquiry",
    name: "Schengen Business Visa Form",
    code: "Form SCH-2026",
    category: "Europe (Schengen)",
    description: "Standard Harmonized Schengen Visa Application Form for business travel to member states.",
  },
  {
    id: "appointment_booking",
    name: "Consular Appointment Booking",
    code: "CAB-606",
    category: "Services",
    description: "Secure submission of requested visa interview dates, fingerprint slots, and application center targets.",
  },
  {
    id: "document_upload",
    name: "Biometric Document Upload Hub",
    code: "DUH-707",
    category: "Services",
    description: "Visual workspace for dragging, scanning, and reviewing required application attachments with audit checks.",
  },
  {
    id: "candidate_recruitment",
    name: "Global Talent Recruitment Form",
    code: "GTR-808",
    category: "Recruitment",
    description: "Registration for foreign workforce candidates, detailing technical skills, salary expectations, and work histories.",
  },
  {
    id: "employer_demand",
    name: "Sponsor Labor Clearance Demand",
    code: "SLCD-909",
    category: "Recruitment",
    description: "Submit recruitment slots, vacancies, and wage offerings for foreign hire labor clearance.",
  },
  {
    id: "general_contact",
    name: "Consular Support & Appeals",
    code: "CSA-100",
    category: "Services",
    description: "Support, appeal inquiries, feedback, and expedited application requests directly to visa advisors."
  }
];

export const INITIAL_FORM_DATA: VisaFormData = {
  family: "",
  given: "",
  dob: "",
  gender: "",
  city: "",
  country: "",
  passNum: "",
  passCountry: "",
  passExp: "",
  address: "",
  phone: "",
  email: "",

  empName: "",
  empAddress: "",
  empNzbn: "",
  empPhone: "",
  empEmail: "",
  jobTitle: "",
  anzsco: "",

  client_destinationCountry: "",
  client_travelPurpose: "",
  client_stayDuration: "",

  work_permitType: "",
  work_contractDuration: "",
  work_monthlySalary: "",

  assess_educationLevel: "",
  assess_experienceYears: "",
  assess_englishScore: "",
  assess_targetCountry: "",
  assess_fundsAvailable: "",

  student_intendedCourse: "",
  student_universityOffer: "",
  student_academicBackground: "",
  student_financialSponsor: "",

  business_companyRegNo: "",
  business_investmentBudget: "",
  business_tripPurpose: "",

  appt_date: "",
  appt_location: "",
  appt_time: "",
  appt_type: "",

  doc_passportName: "",
  doc_photoName: "",
  doc_jobOfferName: "",
  doc_medicalName: "",

  recruit_skills: "",
  recruit_certifications: "",
  recruit_expectedSalary: "",

  demand_vacanciesCount: "",
  demand_hourlyWage: "",
  demand_experienceRequired: "",

  contact_subject: "",
  contact_message: "",
  contact_urgency: "",
  passportPhoto: "",
};
