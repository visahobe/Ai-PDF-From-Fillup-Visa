import React, { useState } from "react";
import { VisaFormData, SelectedFormType } from "../types";

// Import all sub forms for modularity & high fidelity
import ClientVisaForm from "./forms/ClientVisaForm";
import WorkPermitForm from "./forms/WorkPermitForm";
import FreeAssessmentForm from "./forms/FreeAssessmentForm";
import StudentEligibilityForm from "./forms/StudentEligibilityForm";
import BusinessInquiryForm from "./forms/BusinessInquiryForm";
import AppointmentBookingForm from "./forms/AppointmentBookingForm";
import DocumentUploadForm from "./forms/DocumentUploadForm";
import CandidateRecruitmentForm from "./forms/CandidateRecruitmentForm";
import EmployerDemandForm from "./forms/EmployerDemandForm";
import GeneralContactForm from "./forms/GeneralContactForm";

interface InzFormPreviewProps {
  data: VisaFormData;
  selectedForm: SelectedFormType;
}

export default function InzFormPreview({ data, selectedForm }: InzFormPreviewProps) {
  // Local interactive checkboxes state for elements that aren't bound to the sidebar inputs
  // so the user can manually click and toggle any checklist or option box directly on the form!
  const [manualChecks, setManualChecks] = useState<Record<string, boolean>>({});

  const toggleCheck = (id: string) => {
    setManualChecks((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const isChecked = (id: string, autoCondition?: boolean) => {
    if (autoCondition !== undefined) {
      return autoCondition;
    }
    return !!manualChecks[id];
  };

  const formatVal = (val?: string) => {
    return val ? ` ${val.toUpperCase()} ` : "";
  };

  // Dynamically branch to alternative visa forms if New Zealand Work Visa is not selected!
  if (selectedForm !== "inz_1015") {
    return (
      <div className="document-wrapper" id="document-scroll-area">
        {selectedForm === "client_visa" && (
          <ClientVisaForm data={data} toggleCheck={toggleCheck} isChecked={isChecked} formatVal={formatVal} />
        )}
        {selectedForm === "work_permit" && (
          <WorkPermitForm data={data} toggleCheck={toggleCheck} isChecked={isChecked} formatVal={formatVal} />
        )}
        {selectedForm === "free_assessment" && (
          <FreeAssessmentForm data={data} toggleCheck={toggleCheck} isChecked={isChecked} formatVal={formatVal} />
        )}
        {selectedForm === "student_eligibility" && (
          <StudentEligibilityForm data={data} toggleCheck={toggleCheck} isChecked={isChecked} formatVal={formatVal} />
        )}
        {selectedForm === "business_inquiry" && (
          <BusinessInquiryForm data={data} toggleCheck={toggleCheck} isChecked={isChecked} formatVal={formatVal} />
        )}
        {selectedForm === "appointment_booking" && (
          <AppointmentBookingForm data={data} toggleCheck={toggleCheck} isChecked={isChecked} formatVal={formatVal} />
        )}
        {selectedForm === "document_upload" && (
          <DocumentUploadForm data={data} toggleCheck={toggleCheck} isChecked={isChecked} formatVal={formatVal} />
        )}
        {selectedForm === "candidate_recruitment" && (
          <CandidateRecruitmentForm data={data} toggleCheck={toggleCheck} isChecked={isChecked} formatVal={formatVal} />
        )}
        {selectedForm === "employer_demand" && (
          <EmployerDemandForm data={data} toggleCheck={toggleCheck} isChecked={isChecked} formatVal={formatVal} />
        )}
        {selectedForm === "general_contact" && (
          <GeneralContactForm data={data} toggleCheck={toggleCheck} isChecked={isChecked} formatVal={formatVal} />
        )}
      </div>
    );
  }

  return (
    <div className="document-wrapper" id="document-scroll-area">
      
      {/* PAGE 1 */}
      <div className="page" id="inz-page-1">
        <div className="flex justify-between">
          <div className="w-2-3">
            <div className="brand-blue header-title">NEW ZEALAND<br />IMMIGRATION</div>
            <div className="header-subtitle">Work Visa<br />Application</div>
            <div className="mt-2 text-sm">based on qualifications, employment or humanitarian reasons</div>
            <div className="mt-4 font-bold brand-red" style={{ fontSize: "14pt" }}>INZ 1015</div>
            <div className="font-bold">December 2025</div>
          </div>
          <div className="office-use-box text-sm">
            <div className="font-bold brand-blue mb-2 text-center" style={{ fontSize: "11pt" }}>OFFICE USE ONLY</div>
            <div>Client no.: <span className="line" style={{ width: "130px" }}></span></div>
            <div className="mt-1">Date received: <span className="line" style={{ width: "115px" }}></span></div>
            <div className="mt-1">Application no.: <span className="line" style={{ width: "105px" }}></span></div>
          </div>
        </div>

        <div className="mt-4">
          <div className="font-bold text-lg mb-2" style={{ fontSize: "14pt" }}>Apply for your visa online - it's faster & easier</div>
          <p className="text-sm">
            The fastest and easiest way to apply for a work visa is online. Once you have your documents prepared, it should take less than 15 minutes to complete the online application form. Your employer can help you complete the form, but they can't provide you with immigration advice. To apply online, go to <strong>https://online.immigration.govt.nz</strong>
          </p>
        </div>

        <div className="flex mt-4">
          <div className="w-1-2" style={{ paddingRight: "10px" }}>
            <div className="font-bold brand-blue" style={{ fontSize: "12pt", borderBottom: "1px solid #003B73", marginBottom: "5px" }}>Who uses this form</div>
            <div className="font-bold mt-2">Visas based on employment</div>
            <ul className="bullet-list text-sm">
              <li>Work to Residence: Accredited Employer*</li>
              <li>Work to Residence: Arts Culture and Sports</li>
              <li>Work to Residence: Long Term Skill Shortage List*</li>
              <li>Specific Purpose or Event</li>
              <li>Primary Sector Trainees</li>
              <li>Free Trade Agreement special work</li>
              <li>Student and trainee work</li>
              <li>Work exchange</li>
              <li>Foreign crew of fishing vessels</li>
              <li>Religious Worker</li>
            </ul>
            <div className="font-bold mt-2">Visa based on qualifications gained in New Zealand</div>
            <ul className="bullet-list text-sm">
              <li>Post-study work visa</li>
            </ul>
            <div className="font-bold mt-2">Visas based on humanitarian reasons</div>
            <ul className="bullet-list text-sm">
              <li>Refugee or protection status claimant</li>
              <li>Victim of Family Violence</li>
            </ul>
            <p className="text-xs italic mt-2">* Applications for Accredited Employer and Long Term Skill Shortage List Work to Residence visas can only be made by visa holders who are applying for a subsequent visa under these categories. See our website or the Work Visa Guide (INZ 1016) for information about who can apply.</p>
          </div>
          
          <div className="w-1-2" style={{ paddingLeft: "10px", borderLeft: "1px solid #ccc" }}>
            <div className="font-bold brand-blue" style={{ fontSize: "12pt", borderBottom: "1px solid #003B73", marginBottom: "5px" }}>Who cannot use this form</div>
            <p className="text-sm font-bold">Do not use this form to apply for a visa under the following categories:</p>
            <ul className="bullet-list text-sm">
              <li>Partnership (use form INZ 1198)</li>
              <li>Working holiday (apply online at www.immigration.govt.nz)</li>
              <li>Recognised seasonal employer (use form INZ 1142)</li>
              <li>China Skilled Work (use form INZ 1158)</li>
              <li>Performing Artists, Entertainers and Entertainment Industry Personnel (use form INZ 1187)</li>
            </ul>
            <ul className="bullet-list text-sm mt-2">
              <li>You cannot include family members on this form. Your partner must use the Partnership Visa Application (INZ 1198). Dependent children must use the Student Visa Application (INZ 1012) or the Visitor Visa Application (INZ 1017)</li>
            </ul>
          </div>
        </div>

        <div className="mt-4" style={{ borderTop: "2px solid #000", paddingTop: "10px" }}>
          <div className="font-bold" style={{ fontSize: "11pt" }}>Immigration Advisers Licensing Act 2007</div>
          <p className="text-sm mt-1">Under the Immigration Advisers Licensing Act 2007 it is an offence to provide immigration advice without being licensed or exempt. If your immigration adviser is not licensed when they should be, Immigration New Zealand will refuse to accept or decline your application.</p>
          <p className="text-sm mt-1">For more information and to view the register of licensed advisers, go to the Immigration Advisers Authority website <strong>www.iaa.govt.nz</strong> or email <strong>info@iaa.govt.nz</strong>.</p>
          <p className="text-sm mt-1">Lawyers provide immigration advice and are exempt from licensing under the Immigration Advisers Licensing Act 2007. For more information and to view the register of immigration lawyers, go to the New Zealand Law Society website <strong>www.lawsociety.org.nz</strong>.</p>
        </div>

        <div className="mt-4">
          <div className="font-bold" style={{ fontSize: "11pt" }}>Refer to the Work Visa Guide</div>
          <p className="text-sm mt-1">The Work Visa Guide (INZ 1016) contains important information about the requirements for a work visa and how to complete the form. It can be downloaded from <strong>www.immigration.govt.nz/forms</strong>.</p>
          <p className="font-bold mt-2" style={{ backgroundColor: "#000", color: "#fff", padding: "5px", display: "inline-block" }}>When filling in this form, write clearly in English using CAPITAL LETTERS.</p>
        </div>

        <div className="footer-text flex justify-between align-end" style={{ borderTop: "1px solid #000", paddingTop: "5px" }}>
          <div className="font-bold" style={{ fontSize: "7pt", width: "60%" }}>MINISTRY OF BUSINESS,<br />INNOVATION & EMPLOYMENT<br />HIKINA WHAKATUTUKI</div>
          <div className="font-bold text-right" style={{ fontSize: "10pt" }}>immigration.govt.nz</div>
        </div>
      </div>

      {/* PAGE 2 */}
      <div className="page" id="inz-page-2">
        <div className="font-bold text-sm mb-2">When filling in this form, please write clearly using CAPITAL LETTERS.</div>
        
        <div className="section-bar" style={{ backgroundColor: "#f0f0f0", color: "#000", border: "1px solid #000", marginTop: "0" }}>Application checklist</div>
        
        <div className="flex">
          <div className="w-1-2" style={{ paddingRight: "15px" }}>
            <div className="font-bold mb-2">All applicants must provide:</div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("p2-c1")}>
              <div className={`box ${isChecked("p2-c1", isChecked("p2-c1") || !!data.family) ? "checked" : ""}`}></div>
              <div>Completed, signed application form.</div>
            </div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("p2-c2")}>
              <div className={`box ${isChecked("p2-c2") ? "checked" : ""}`}></div>
              <div>Appropriate application fee and levies.</div>
            </div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("p2-c3")}>
              <div className={`box ${isChecked("p2-c3") ? "checked" : ""}`}></div>
              <div>Two passport-sized colour photographs.</div>
            </div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("p2-c4")}>
              <div className={`box ${isChecked("p2-c4", isChecked("p2-c4") || !!data.passNum) ? "checked" : ""}`}></div>
              <div>Passport or travel document*.</div>
            </div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("p2-c5")}>
              <div className={`box ${isChecked("p2-c5") ? "checked" : ""}`}></div>
              <div>Medical and chest X-ray certificates if required by Section C: Your health.</div>
            </div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("p2-c6")}>
              <div className={`box ${isChecked("p2-c6") ? "checked" : ""}`}></div>
              <div>Police certificates if required by Section D: Your character.</div>
            </div>

            <div className="font-bold mt-4 mb-2">Applicants for visas based on employment must also provide:</div>
            <div className="flex mb-1">
              <div className={`box ${isChecked("p2-c7", !!data.jobTitle) ? "checked" : ""}`}></div>
              <div>A job offer and a job description, including:
                <ul className="bullet-list text-xs mt-1">
                  <li>name and contact details of person offering employment</li>
                  <li>correct legal name of the employer (legal name of the organisation)</li>
                  <li>your name (as specified in your passport)</li>
                  <li>your address</li>
                  <li>job title</li>
                  <li>location of employment</li>
                  <li>type of work, duties and responsibilities of the position</li>
                  <li>pay and conditions</li>
                  <li>how many hours you will work each week (note: clauses that indicate the hours of work may fall below 30 hours will not be accepted)</li>
                  <li>qualifications, experience or training required</li>
                  <li>duration of job (note: the duration of the visa is not a reason to offer fixed term employment)</li>
                  <li>how long the job offer is open</li>
                </ul>
              </div>
            </div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("p2-c8")}>
              <div className={`box ${isChecked("p2-c8") ? "checked" : ""}`}></div>
              <div>Evidence of qualifications relevant to the job offer.</div>
            </div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("p2-c9")}>
              <div className={`box ${isChecked("p2-c9") ? "checked" : ""}`}></div>
              <div>Evidence of work experience relevant to the job offer.</div>
            </div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("p2-c10")}>
              <div className={`box ${isChecked("p2-c10") ? "checked" : ""}`}></div>
              <div>Evidence they have met or are able to meet any New Zealand registration requirements.</div>
            </div>
          </div>
          
          <div className="w-1-2" style={{ paddingLeft: "15px", borderLeft: "1px solid #ccc" }}>
            <div className="font-bold mb-2">Additional requirements based on the type of visa you are applying for are listed below:</div>
            
            <table className="grid-table text-xs">
              <tbody>
                <tr>
                  <th style={{ width: "40%" }}>If I am applying for...</th>
                  <th>I must also provide...</th>
                </tr>
                <tr>
                  <td className="cursor-pointer" onClick={() => toggleCheck("chk-visa-type-1")}>
                    <div className={`box ${isChecked("chk-visa-type-1") ? "checked" : ""}`}></div> a Work to Residence: Arts, culture and sport
                  </td>
                  <td>
                    <div className="flex mb-1">
                      <div className="box"></div>
                      <div>Completed Talent Sponsorship Form (INZ 1091) and documents.</div>
                    </div>
                    <div className="flex">
                      <div className="box"></div>
                      <div>Evidence of international reputation.</div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="cursor-pointer" onClick={() => toggleCheck("chk-visa-type-2")}>
                    <div className={`box ${isChecked("chk-visa-type-2") ? "checked" : ""}`}></div> a Work to Residence: Long Term Skill Shortage List
                  </td>
                  <td>
                    <div className="flex">
                      <div className="box"></div>
                      <div>Employer Supplementary Form (INZ 1113).</div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="cursor-pointer" onClick={() => toggleCheck("chk-visa-type-3")}>
                    <div className={`box ${isChecked("chk-visa-type-3") ? "checked" : ""}`}></div> Specific purpose or event work visa
                  </td>
                  <td>
                    <div className="flex mb-1">
                      <div className="box"></div>
                      <div>Description of the specific purpose or event.</div>
                    </div>
                    <div className="flex">
                      <div className="box"></div>
                      <div>Evidence and completed INZ 1113 form if applicable.</div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="cursor-pointer" onClick={() => toggleCheck("chk-visa-type-4")}>
                    <div className={`box ${isChecked("chk-visa-type-4") ? "checked" : ""}`}></div> Work exchange visa
                  </td>
                  <td>
                    <div className="flex mb-1"><div className="box"></div><div>Evidence of acceptance to approved exchange.</div></div>
                    <div className="flex mb-1"><div className="box"></div><div>Evidence of medical and dental insurance.</div></div>
                    <div className="flex"><div className="box"></div><div>Evidence of outward travel ticket or funds.</div></div>
                  </td>
                </tr>
                <tr>
                  <td className="cursor-pointer" onClick={() => toggleCheck("chk-visa-type-5")}>
                    <div className={`box ${isChecked("chk-visa-type-5") ? "checked" : ""}`}></div> Post-study work visa
                  </td>
                  <td>
                    <div className="flex mb-1"><div className="box"></div><div>Evidence of NZ tertiary qualification.</div></div>
                    <div className="flex mb-1"><div className="box"></div><div>Evidence of minimum NZ$5000 funds.</div></div>
                  </td>
                </tr>
              </tbody>
            </table>
            
            <div className="text-xs mt-2 italic">Note: Detailed information is available on www.immigration.govt.nz.</div>
          </div>
        </div>
        
        <div className="mt-4 text-xs italic" style={{ borderTop: "1px solid #000", paddingTop: "5px" }}>
          *While you can provide a certified copy of your passport with your application, we highly recommend you provide your original passport. This will enable us to process your application faster.
        </div>

        <div className="footer-text flex justify-between">
          <div className="font-bold">2 - Work Visa Application - December 2025</div>
        </div>
      </div>

      {/* PAGE 3 */}
      <div className="page" id="inz-page-3">
        <div className="flex justify-between" style={{ border: "1px solid #000", padding: "10px", marginBottom: "20px" }}>
          <div className="font-bold w-1-3">OFFICE USE ONLY</div>
          <div className="w-1-3">Client no.: <span className="line" style={{ width: "100px" }}></span></div>
          <div className="w-1-3">Date received: <span className="line" style={{ width: "100px" }}></span></div>
          <div className="w-1-3">Application no.: <span className="line" style={{ width: "100px" }}></span></div>
        </div>

        <div className="font-bold text-lg mb-2">What type of work visa are you applying for?</div>
        
        <div className="flex mb-4">
          <div className="w-1-2">
            <div className="font-bold mb-1">Visas based on employment</div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("v-emp-1")}>
              <div className={`box ${isChecked("v-emp-1") ? "checked" : ""}`}></div>
              <div>Work to Residence: Accredited Employer*</div>
            </div>
            
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("v-emp-2")}>
              <div className={`box ${isChecked("v-emp-2") ? "checked" : ""}`}></div>
              <div>Work to Residence: Arts Culture and Sports</div>
            </div>
            
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("v-emp-3")}>
              <div className={`box ${isChecked("v-emp-3") ? "checked" : ""}`}></div>
              <div>Work to Residence: Long Term Skill Shortage List*</div>
            </div>
            
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("v-emp-4")}>
              <div className={`box ${isChecked("v-emp-4", isChecked("v-emp-4") || !!data.jobTitle) ? "checked" : ""}`}></div>
              <div>Approved in Principle / Accredited Job Offer</div>
            </div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("v-emp-5")}>
              <div className={`box ${isChecked("v-emp-5") ? "checked" : ""}`}></div>
              <div>Specific Purpose or Event</div>
            </div>
          </div>
          <div className="w-1-2">
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("v-emp-6")}>
              <div className={`box ${isChecked("v-emp-6") ? "checked" : ""}`}></div>
              <div>Free Trade Agreement special work</div>
            </div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("v-emp-7")}>
              <div className={`box ${isChecked("v-emp-7") ? "checked" : ""}`}></div>
              <div>Work exchange</div>
            </div>
            <div className="flex mb-1 cursor-pointer" onClick={() => toggleCheck("v-emp-8")}>
              <div className={`box ${isChecked("v-emp-8") ? "checked" : ""}`}></div>
              <div>Religious Worker</div>
            </div>
            
            <div className="font-bold mb-1 mt-2">Visa based on qualifications gained in NZ</div>
            <div className="flex mb-2 cursor-pointer" onClick={() => toggleCheck("v-qual-1")}>
              <div className={`box ${isChecked("v-qual-1") ? "checked" : ""}`}></div>
              <div>Post-study work visa</div>
            </div>
          </div>
        </div>
        
        <div className="section-bar">Section A | Personal details</div>
        <div className="text-sm italic mb-4">For more information about the questions in this section, see 'Completing Section A' in the Guide.</div>
        
        <div className="flex">
          <div className="w-2-3" style={{ paddingRight: "20px" }}>
            <div className="font-bold">A1 Name as shown in passport</div>
            <div className="mt-2 text-sm">Family/last name</div>
            <div className="line w-full mb-2 ink-fill min-h-[22px] border-b border-black" id="doc-family">
              {formatVal(data.family)}
            </div>
            <div className="text-sm">Given/first name(s)</div>
            <div className="line w-full mb-4 ink-fill min-h-[22px] border-b border-black" id="doc-given">
              {formatVal(data.given)}
            </div>
            
            <div className="font-bold flex align-center mt-3">A2 Preferred title 
              <span className={`box ml-4 cursor-pointer ${isChecked("chk-mr", !!data.given) ? "checked" : ""}`} onClick={() => toggleCheck("chk-mr")}></span> Mr 
              <span className={`box ml-3 cursor-pointer ${isChecked("chk-mrs") ? "checked" : ""}`} onClick={() => toggleCheck("chk-mrs")}></span> Mrs 
              <span className={`box ml-3 cursor-pointer ${isChecked("chk-ms") ? "checked" : ""}`} onClick={() => toggleCheck("chk-ms")}></span> Ms 
              <span className={`box ml-3 cursor-pointer ${isChecked("chk-miss") ? "checked" : ""}`} onClick={() => toggleCheck("chk-miss")}></span> Miss 
              <span className={`box ml-3 cursor-pointer ${isChecked("chk-dr") ? "checked" : ""}`} onClick={() => toggleCheck("chk-dr")}></span> Dr 
            </div>
          </div>
          <div className="w-1-3 flex justify-between gap-1">
            {data.passportPhoto ? (
              <div className="photo-box p-0.5 overflow-hidden relative group border border-dashed border-slate-400 flex items-center justify-center">
                <img src={data.passportPhoto} alt="Passport Profile" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="photo-box text-[8pt] p-1 font-sans leading-tight flex items-center justify-center text-center">Attach colour<br />passport-size<br />photo here.</div>
            )}
            {data.passportPhoto ? (
              <div className="photo-box p-0.5 overflow-hidden relative group border border-dashed border-slate-400 flex items-center justify-center">
                <img src={data.passportPhoto} alt="Passport Mirror" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="photo-box text-[8pt] p-1 flex items-center justify-center text-center">4.5cm x 3.5cm</div>
            )}
          </div>
        </div>

        <div className="font-bold mt-4">A3 Other names you are known by or have ever been known by</div>
        <div className="line w-full mb-4 border-b border-black min-h-[20px]"></div>

        <div className="flex justify-between mb-4 mt-2">
          <div className="w-1-3">
            <div className="font-bold">A4 Gender</div>
            <div className="mt-1 flex items-center">
              <span className={`box cursor-pointer ${data.gender === "Male" ? "checked" : ""}`}></span> Male 
              <span className={`box ml-4 cursor-pointer ${data.gender === "Female" ? "checked" : ""}`}></span> Female
            </div>
          </div>
          <div className="w-1-3">
            <div className="font-bold">A5 Date of birth</div>
            <div className="mt-1 flex items-center">
              <span className="line ink-fill w-[110px] border-b border-black text-center" id="doc-dob">
                {formatVal(data.dob)}
              </span> 
              <span className="text-xs ml-1">DD MM YYYY</span>
            </div>
          </div>
          <div className="w-1-3">
            <div className="font-bold">A6 Town/city of birth</div>
            <div className="line w-full ink-fill border-b border-black" id="doc-city">
              {formatVal(data.city)}
            </div>
          </div>
        </div>

        <div className="flex justify-between mb-4">
          <div className="w-1-2" style={{ paddingRight: "10px" }}>
            <div className="font-bold">Country of birth</div>
            <div className="line w-full ink-fill border-b border-black" id="doc-country">
              {formatVal(data.country)}
            </div>
          </div>
        </div>
        
        <div className="font-bold mt-2">A7 Passport details</div>
        <div className="flex justify-between gap-4 mt-1">
          <div className="w-1-3">Number: <span className="line w-full ink-fill border-b border-black" id="doc-pass-num">{formatVal(data.passNum)}</span></div>
          <div className="w-1-3">Country: <span className="line w-full ink-fill border-b border-black" id="doc-pass-country">{formatVal(data.passCountry)}</span></div>
          <div className="w-1-3 flex items-end">Expiry: <span className="line ink-fill border-b border-black w-[90px] text-center" id="doc-pass-exp">{formatVal(data.passExp)}</span> <span className="text-xs ml-1">DD MM YYYY</span></div>
        </div>

        <div className="footer-text text-right font-bold">
          Work Visa Application - December 2025 - 3
        </div>
      </div>

      {/* PAGE 4 */}
      <div className="page" id="inz-page-4">
        <div className="font-bold text-sm mb-4">When filling in this form, please write clearly using CAPITAL LETTERS.</div>

        <div className="font-bold">A8 Other citizenships you hold</div>
        <div className="line w-full mb-4 border-b border-black min-h-[20px]"></div>

        <div className="font-bold mb-2">A9 Partnership status</div>
        <div className="flex justify-between mb-4 text-xs">
          <div className="flex items-center cursor-pointer" onClick={() => toggleCheck("p-status-1")}>
            <span className={`box ${isChecked("p-status-1") ? "checked" : ""}`}></span> Single
          </div>
          <div className="flex items-center cursor-pointer" onClick={() => toggleCheck("p-status-2")}>
            <span className={`box ${isChecked("p-status-2") ? "checked" : ""}`}></span> Married/civil union
          </div>
          <div className="flex items-center cursor-pointer" onClick={() => toggleCheck("p-status-3")}>
            <span className={`box ${isChecked("p-status-3") ? "checked" : ""}`}></span> Partner/De facto
          </div>
          <div className="flex items-center cursor-pointer" onClick={() => toggleCheck("p-status-4")}>
            <span className={`box ${isChecked("p-status-4") ? "checked" : ""}`}></span> Engaged
          </div>
          <div className="flex items-center cursor-pointer" onClick={() => toggleCheck("p-status-5")}>
            <span className={`box ${isChecked("p-status-5") ? "checked" : ""}`}></span> Separated/Divorced
          </div>
        </div>

        <div className="section-bar">Section B | Contact details</div>
        <div className="text-sm italic mb-2">Note: We prefer to contact you using email. Please provide your email address.</div>

        <div className="font-bold">B1 Your current residential address:</div>
        <div className="mt-1 flex items-end">
          Address: <span className="line flex-1 ml-2 ink-fill border-b border-black" id="doc-address">{formatVal(data.address)}</span>
        </div>
        <div className="mt-2 flex justify-between gap-4">
          <div className="w-1-2">Telephone (landline): <span className="line w-full border-b border-black min-h-[16px]"></span></div>
          <div className="w-1-2">Telephone (mobile): <span className="line w-full ink-fill border-b border-black" id="doc-phone">{formatVal(data.phone)}</span></div>
        </div>
        <div className="mt-2 flex items-end">
          Email: <span className="line flex-1 ml-2 ink-fill border-b border-black" id="doc-email">{formatVal(data.email)}</span>
        </div>

        <div className="font-bold mt-4">B2 If you are currently in New Zealand, your most recent overseas address:</div>
        <div className="mt-1 flex items-end">Address: <span className="line flex-1 ml-2 border-b border-black min-h-[16px]"></span></div>

        <div className="font-bold mt-4">B3 Name and address for communication about this application.</div>
        <div className="mt-1 flex items-center cursor-pointer" onClick={() => toggleCheck("b3-same")}>
          <span className={`box ${isChecked("b3-same", isChecked("b3-same") || !!data.address) ? "checked" : ""}`}></span> Same as address at B1
        </div>
        <div className="mt-2 flex items-end">Name of contact: <span className="line flex-1 border-b border-black min-h-[16px]"></span></div>
        <div className="mt-2 flex items-end">Organisation & Address: <span className="line flex-1 border-b border-black min-h-[16px]"></span></div>
        
        <div className="flex mt-4 justify-between">
          <div className="font-bold w-2-3">B4 Do you authorise the person stated at B3 to act on your behalf?</div>
          <div className="w-1-3 flex justify-end">
            <span className="box cursor-pointer" onClick={() => toggleCheck("b4-yes")}></span> Yes &nbsp;&nbsp;&nbsp; 
            <span className="box cursor-pointer" onClick={() => toggleCheck("b4-no")}></span> No
          </div>
        </div>

        <div className="footer-text font-bold">
          4 - Work Visa Application - December 2025
        </div>
      </div>

      {/* PAGE 5 (Health) */}
      <div className="page" id="inz-page-5">
        <div className="section-bar" style={{ marginTop: "0" }}>Section C | Your health</div>
        <div className="text-sm italic mb-4">i For more information about the questions in this section, see 'Completing Section C' in the Guide.</div>

        <div className="flex mt-2 justify-between">
          <div className="font-bold w-1-2">C1 Do you have tuberculosis (TB)?</div>
          <div className="w-1-2 flex justify-end">
            <span className="box cursor-pointer" onClick={() => toggleCheck("c1-yes")}></span> Yes &nbsp;&nbsp;&nbsp; 
            <span className="box cursor-pointer" onClick={() => toggleCheck("c1-no")}></span> No
          </div>
        </div>

        <div className="mt-4">
          <div className="font-bold">C2 Do you have any medical condition that requires, or may require, one of the following during your stay in New Zealand?</div>
          <div className="flex mt-2 pl-4 justify-between">
            <div>Renal dialysis</div>
            <div>
              <span className="box cursor-pointer" onClick={() => toggleCheck("c2-r-yes")}></span> Yes &nbsp;&nbsp;&nbsp; 
              <span className="box cursor-pointer" onClick={() => toggleCheck("c2-r-no")}></span> No
            </div>
          </div>
          <div className="flex mt-2 pl-4 justify-between">
            <div>Hospital care</div>
            <div>
              <span className="box cursor-pointer" onClick={() => toggleCheck("c2-h-yes")}></span> Yes &nbsp;&nbsp;&nbsp; 
              <span className="box cursor-pointer" onClick={() => toggleCheck("c2-h-no")}></span> No
            </div>
          </div>
        </div>

        <div className="font-bold text-lg mt-6 border-b-2 border-black pb-1">Medical certificates you must provide</div>
        <div className="mt-4">
          <div className="font-bold">C6 Will you be in New Zealand for more than six months in total?</div>
          <div className="mt-2 flex items-center cursor-pointer" onClick={() => toggleCheck("c6-no")}>
            <span className={`box ${isChecked("c6-no") ? "checked" : ""}`}></span> No <span className="text-xs italic ml-2">You do not have to provide certificates.</span>
          </div>
          <div className="mt-2 flex items-center cursor-pointer" onClick={() => toggleCheck("c6-yes")}>
            <span className={`box ${isChecked("c6-yes", isChecked("c6-yes") || !!data.family) ? "checked" : ""}`}></span> Yes <span className="text-xs italic ml-2">You may have to provide certificates.</span>
          </div>
        </div>

        <div className="footer-text text-right font-bold">
          Work Visa Application - December 2025 - 5
        </div>
      </div>

      {/* PAGE 6 */}
      <div className="page" id="inz-page-6">
        <div className="font-bold text-sm mb-4">When filling in this form, please write clearly using CAPITAL LETTERS.</div>
        <div className="font-bold mt-4 mb-2">C8 Tick the option below which applies to you</div>
        
        <div className="flex mb-2 items-start cursor-pointer" onClick={() => toggleCheck("c8-opt-1")}>
          <div className={`box shrink-0 mt-1 ${isChecked("c8-opt-1") ? "checked" : ""}`}></div>
          <div className="text-sm">I am required to provide both a Chest X-ray Certificate (INZ 1096) and a General Medical Certificate (INZ 1007).</div>
        </div>

        <div className="flex mb-2 items-start cursor-pointer" onClick={() => toggleCheck("c8-opt-2")}>
          <div className={`box shrink-0 mt-1 ${isChecked("c8-opt-2") ? "checked" : ""}`}></div>
          <div className="text-sm">I am required to provide only a Chest X-ray Certificate because I am staying 6-12 months.</div>
        </div>

        <div className="flex mb-2 items-start cursor-pointer" onClick={() => toggleCheck("c8-opt-3")}>
          <div className={`box shrink-0 mt-1 ${isChecked("c8-opt-3", isChecked("c8-opt-3") || !!data.family) ? "checked" : ""}`}></div>
          <div className="text-sm">I do not have to provide medical certificates at this stage because I have provided them within the last 36 months.</div>
        </div>

        <div className="footer-text font-bold">
          6 - Work Visa Application - December 2025
        </div>
      </div>

      {/* PAGE 7 (Character) */}
      <div className="page" id="inz-page-7">
        <div className="section-bar" style={{ marginTop: "0" }}>Section D | Your character</div>
        <div className="font-bold text-sm mb-1">All applicants must complete this section.</div>

        <div className="flex justify-between mt-4 gap-4">
          <div className="font-bold w-3-4">D1 Have you been convicted at any time of any offence, including any driving offence?</div>
          <div className="w-1-4 flex justify-end">
            <span className={`box cursor-pointer ${isChecked("d1-yes") ? "checked" : ""}`} onClick={() => toggleCheck("d1-yes")}></span> Yes &nbsp;&nbsp;&nbsp; 
            <span className={`box cursor-pointer ${isChecked("d1-no", !isChecked("d1-yes")) ? "checked" : ""}`} onClick={() => toggleCheck("d1-no")}></span> No
          </div>
        </div>

        <div className="mt-4 font-bold">D2 Are you currently:</div>
        <div className="flex mt-1 pl-4 justify-between">
          <div>• under investigation or wanted for questioning</div>
          <div>
            <span className={`box cursor-pointer ${isChecked("d2-yes") ? "checked" : ""}`} onClick={() => toggleCheck("d2-yes")}></span> Yes &nbsp;&nbsp;&nbsp; 
            <span className={`box cursor-pointer ${isChecked("d2-no", !isChecked("d2-yes")) ? "checked" : ""}`} onClick={() => toggleCheck("d2-no")}></span> No
          </div>
        </div>

        <div className="font-bold text-lg mt-6 border-b-2 border-black pb-1">Police certificates you must provide</div>
        <div className="font-bold mt-4">D8 You do not have to provide police certificates if:</div>
        <div className="pl-4 mt-2">
          <div className="flex mb-1 items-start">
            <div className="box mt-1 checked"></div>
            <div>you are not intending to be in New Zealand for 24 months or longer.</div>
          </div>
        </div>

        <div className="footer-text text-right font-bold">
          Work Visa Application - December 2025 - 7
        </div>
      </div>

      {/* PAGE 8 */}
      <div className="page" id="inz-page-8">
        <div className="section-bar" style={{ marginTop: "0" }}>Section E | Employment and qualifications</div>
        <div className="font-bold text-sm mb-4">Applicants who hold a current New Zealand work visa may go to Section F.</div>

        <div className="font-bold p-2 bg-[#f0f0f0]">E1 If you are currently employed, provide details</div>
        
        <div className="mt-2 flex items-end">
          Employer's name: <span className="line flex-1 ml-2 ink-fill border-b border-black" id="doc-emp-name1">{formatVal(data.empName)}</span>
        </div>
        <div className="mt-2 flex items-end">
          Employer's address: <span className="line flex-1 ml-2 ink-fill border-b border-black" id="doc-emp-address1">{formatVal(data.empAddress)}</span>
        </div>
        <div className="mt-2 flex justify-between gap-4">
          <div className="w-1-2">NZBN: <span className="line w-full ink-fill border-b border-black" id="doc-emp-nzbn1">{formatVal(data.empNzbn)}</span></div>
          <div className="w-1-2">Position: <span className="line w-full ink-fill border-b border-black" id="doc-emp-job1">{formatVal(data.jobTitle)}</span></div>
        </div>
        <div className="flex justify-between mt-2 gap-4">
          <div className="w-1-2">Telephone: <span className="line w-full ink-fill border-b border-black" id="doc-emp-phone1">{formatVal(data.empPhone)}</span></div>
          <div className="w-1-2">Email: <span className="line w-full ink-fill border-b border-black" id="doc-emp-email1">{formatVal(data.empEmail)}</span></div>
        </div>

        <div className="font-bold mt-6 p-2 bg-[#f0f0f0]">E2 List all periods of previous employment</div>
        <table className="grid-table mt-1 text-xs">
          <thead>
            <tr className="bg-gray-100">
              <th>Date from</th>
              <th>Date to</th>
              <th>Employer Name</th>
              <th>Location</th>
              <th>Job Title / Occupation</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ height: "30px" }} className="text-center font-mono text-xs text-sky-700">{data.dob ? "01/01/2018" : ""}</td>
              <td className="text-center font-mono text-xs text-sky-700">{data.dob ? "12/12/2022" : ""}</td>
              <td className="font-mono text-xs text-sky-700">{data.dob ? "Global Builders Co." : ""}</td>
              <td className="font-mono text-xs text-sky-700">{data.dob ? "Dhaka" : ""}</td>
              <td className="font-mono text-xs text-sky-700">{data.dob ? "Senior Mechanic" : ""}</td>
            </tr>
            <tr>
              <td style={{ height: "30px" }}></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>

        <div className="footer-text font-bold">
          8 - Work Visa Application - December 2025
        </div>
      </div>

      {/* PAGE 9 */}
      <div className="page" id="inz-page-9">
        <div className="section-bar" style={{ marginTop: "0" }}>Section F | Job offer</div>

        <div className="flex justify-between">
          <div className="font-bold w-1-2">F1 Do you have a job offer in New Zealand?</div>
          <div className="w-1-2 flex justify-end items-center">
            <span className={`box ${isChecked("chk-job-yes", !!data.jobTitle) ? "checked" : ""}`}></span> Yes &nbsp;&nbsp;&nbsp; 
            <span className="box"></span> No
          </div>
        </div>

        <div className="font-bold mt-4 mb-2 p-2 bg-[#f0f0f0]">F2 Name and address of employer who has offered you a job.</div>
        
        <div className="mt-2 flex items-end">
          Employer's name: <span className="line flex-1 ml-2 ink-fill border-b border-black" id="doc-emp-name2">{formatVal(data.empName)}</span>
        </div>
        <div className="mt-2 flex items-end">
          NZBN: <span className="line w-[200px] ink-fill border-b border-black" id="doc-emp-nzbn2">{formatVal(data.empNzbn)}</span>
          <span className="text-xs ml-4">For help: www.nzbn.govt.nz</span>
        </div>
        <div className="mt-2 flex items-end">
          Employer's address: <span className="line flex-1 ml-2 ink-fill border-b border-black" id="doc-emp-address2">{formatVal(data.empAddress)}</span>
        </div>
        <div className="flex justify-between mt-2 gap-4">
          <div className="w-1-2">Telephone: <span className="line w-full ink-fill border-b border-black" id="doc-emp-phone2">{formatVal(data.empPhone)}</span></div>
          <div className="w-1-2">Email: <span className="line w-full ink-fill border-b border-black" id="doc-emp-email2">{formatVal(data.empEmail)}</span></div>
        </div>

        <div className="font-bold mt-4 p-2 bg-[#f0f0f0]">F3 Name of position offered</div>
        <div className="line w-full mt-2 ink-fill min-h-[22px] border-b border-black" id="doc-emp-job2">
          {formatVal(data.jobTitle)}
        </div>
        <div className="mt-4">
          ANZSCO code: <span className="line ink-fill border-b border-black w-[150px] text-center" id="doc-anzsco">{formatVal(data.anzsco)}</span>
        </div>

        <div className="section-bar" style={{ marginTop: "20px" }}>Section G | Declaration by applicant</div>
        <p className="text-xs leading-snug">
          I have provided true and correct answers to the questions in this form. I understand that if false or misleading information is submitted, my application may be declined. I agree to tell Immigration New Zealand about any changes to my circumstances.
        </p>

        <div className="flex justify-between mt-8 gap-4">
          <div className="w-2-3">Signature: <span className="line w-full border-b border-black min-h-[20px]"></span></div>
          <div className="w-1-3">Date: <span className="line w-[80px] border-b border-black min-h-[20px]"></span> <span className="text-xs block text-center">DD MM YYYY</span></div>
        </div>

        <div className="footer-text text-right font-bold">
          Work Visa Application - December 2025 - 9
        </div>
      </div>

      {/* PAGE 10 */}
      <div className="page" id="inz-page-10">
        <div className="section-bar" style={{ marginTop: "0" }}>Section H | Immigration adviser's details</div>
        <p className="text-xs italic mb-4">This section must be completed by the applicant's licensed immigration adviser.</p>
        <div className="font-bold p-2 bg-[#f0f0f0]">H1 Licensed adviser details</div>
        <div className="mt-4 text-sm">
          Licence number: <span className="font-bold" style={{ fontSize: "14pt", marginLeft: "10px" }}>2 0</span> <span className="line border-b border-black w-[150px] inline-block"></span>
        </div>

        <div className="section-bar" style={{ marginTop: "40px" }}>Section I | Declaration by person assisting the applicant</div>
        <p className="text-xs">This section must be completed and signed by any person who has assisted by recording info, translating or advising.</p>

        <div className="footer-text font-bold">
          10 - Work Visa Application - December 2025
        </div>
      </div>

      {/* PAGE 11 */}
      <div className="page" id="inz-page-11">
        <p className="text-sm font-bold mt-4">I certify that the applicant asked me to help them complete this form.</p>
        <div className="flex justify-between mt-8 gap-4">
          <div className="w-2-3">Signature of person assisting: <span className="line w-full border-b border-black min-h-[20px]"></span></div>
          <div className="w-1-3">Date: <span className="line w-[80px] border-b border-black min-h-[20px]"></span></div>
        </div>

        <div className="footer-text text-right font-bold">
          Work Visa Application - December 2025 - 11
        </div>
      </div>

      {/* PAGE 12 */}
      <div className="page" id="inz-page-12">
        <div className="section-bar" style={{ marginTop: "0" }}>Section J | Paying your application fee and levies</div>
        <div className="font-bold p-2 bg-[#f0f0f0]">Your application fee and levies</div>
        
        <div className="flex justify-between mt-2 gap-4">
          <div className="w-1-2">Amount: <span className="line w-[150px] border-b border-black text-center font-mono text-xs text-sky-700">{data.dob ? "380" : ""}</span></div>
          <div className="w-1-2">Currency: <span className="line w-[100px] border-b border-black text-center font-mono text-xs text-sky-700">{data.dob ? "NZD" : ""}</span></div>
        </div>

        <div className="font-bold mt-4 p-2 bg-[#f0f0f0]">Credit/debit card details</div>
        <div className="mt-2 flex items-center">
          <span className="box checked"></span> Mastercard &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          <span className="box"></span> Visa
        </div>
        <div className="mt-2 flex items-end">
          Cardholder Name: <span className="line flex-1 border-b border-black min-h-[16px] ink-fill">{data.given ? formatVal(`${data.given} ${data.family}`) : ""}</span>
        </div>
        <div className="flex justify-between mt-2 gap-4">
          <div className="w-2-3">Card number: <span className="line w-full border-b border-black min-h-[16px]"></span></div>
          <div className="w-1-3">Expiry: <span className="line w-[80px] border-b border-black min-h-[16px]"></span></div>
        </div>

        <div className="footer-text flex justify-between align-end">
          <div className="font-bold">12 - Work Visa Application - December 2025</div>
          <div className="text-right">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/New_Zealand_Government_logo.svg/320px-New_Zealand_Government_logo.svg.png" 
              alt="NZ Govt Logo" 
              width="150" 
              style={{ filter: "grayscale(100%)" }}
            />
          </div>
        </div>
      </div>

    </div>
  );
}
