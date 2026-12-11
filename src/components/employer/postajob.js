import * as React from "react";
import { useState, useEffect } from "react";
import { CenterPopup } from "../notify/Notify";
import axios from "axios";
import { CREATE_JOB, UPDATE_JOB } from "../../endpoints";
import "./jobs.css";
import "./postajob.css";
import PurpleDialog from "../Employee/PurpleDialog";
import EditIcon from "@mui/icons-material/Edit";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";

// Label + control wrapper used by the form below
function Field({ label, error, children }) {
  return (
    <label className={`pj-field${error ? " has-error" : ""}`}>
      <span>{label}</span>
      {children}
      {error && <small className="pj-error" role="alert">{error}</small>}
    </label>
  );
}

const OTHER = "Other";
const MAX_DISABILITIES = 5;

const industries = [
  { id: "1", name: "IT and ITE Services", abbreviation: "IT and ITE Services" },
  {
    id: "2",
    name: "Banking, Financial Service, and Insurance",
    abbreviation: "Banking, Financial Service, and Insurance",
  },
  {
    id: "3",
    name: "Retail and E-Commerce",
    abbreviation: "Retail and E-Commerce",
  },
  { id: "4", name: "FinTech", abbreviation: "FinTech" },
  { id: "5", name: "Tele Communications", abbreviation: "Tele Communications" },
  {
    id: "6",
    name: "Healthcare and pharmaceuticals",
    abbreviation: "Healthcare and pharmaceuticals",
  },
  {
    id: "7",
    name: "Education and Training",
    abbreviation: "Education and Training",
  },

   {
    id: "8",
    name: "Engineering Jobs",
    abbreviation: "Engineering Jobs",
  },

  {
    id: "9",
    name: "Education Jobs",
    abbreviation: "Education Jobs",
  },

  {
    id: "10",
    name: "Government Jobs",
    abbreviation: "Government Jobs",
  },

];

const qualifications = [
  { id: "1", name: "10th class", abbreviation: "10th Psass" },
  { id: "2", name: "12th class", abbreviation: "12th Pass" },
  { id: "3", name: "Diploma", abbreviation: "Diploma" },
  { id: "4", name: "Bachelors", abbreviation: "Bachelors" },
  { id: "5", name: "Masters", abbreviation: "Masters" },
  { id: "6", name: "Doctorate", abbreviation: "Doctorate" },
];

const departments = [
  {
    id: 1,
    name: "IT & Information security",
    abbreviation: "IT & Information security",
  },
  {
    id: 2,
    name: "Data Science & analytics",
    abbreviation: "Data Science & analytics",
  },
  {
    id: 3,
    name: "Human Resource Management",
    abbreviation: "Human Resource Management",
  },
  {
    id: 4,
    name: "Engineering(Hardware & Software)",
    abbreviation: "Engineering(Hardware & Software)",
  },
  { id: 5, name: "Consulting", abbreviation: "Consulting" },
  {
    id: 6,
    name: "UI, UX design and architecture",
    abbreviation: "UI, UX design and architecture",
  },
  {
    id: 7,
    name: "Banking & Finance",
    abbreviation: "Banking & Finance",
  },

  {
    id: 8,
    name: "Engineering",
    abbreviation: "Engineering",
  },

  {
    id: 9,
    name: "Healthcare",
    abbreviation: "Healthcare",
  },

   {
    id: 10,
    name: "Education",
    abbreviation: "Education",
  },

    {
    id: 11,
    name: "Government Jobs",
    abbreviation: "Government Jobs",
  },

];

const disabilities = [
  { id: "1", name: "Blindness", abbreviation: "Blindness" },
  { id: "2", name: "Low vision", abbreviation: "Low vision" },
  {
    id: "3",
    name: "Leprosoy cured persons",
    abbreviation: "Leprosoy cured persons",
  },
  {
    id: "4",
    name: "Locomotor Disability",
    abbreviation: "Locomotor Disability",
  },
  {
    id: "5",
    name: "Intellectual Disability",
    abbreviation: "Intellectual Disability",
  },
  { id: "6", name: "Cerebral Palsy", abbreviation: "Cerebral Palsy" },
  {
    id: "7",
    name: "Specific Learning Disabilities",
    abbreviation: "Specific Learning Disabilities",
  },
  { id: "8", name: "Mental Illness", abbreviation: "Mental Illness" },
  { id: "9", name: "Cerebral Palsy", abbreviation: "Cerebral Palsy" },
  {
    id: "10",
    name: "Specific Learning Disabilities",
    abbreviation: "Specific Learning Disabilities",
  },
  {
    id: "11",
    name: "Speech and Language disability",
    abbreviation: "Speech and Language disability",
  },
  {
    id: "12",
    name: "Hearing Impairment(Deaf and Hard of Hearing)",
    abbreviation: "Hearing Impairment(Deaf and Hard of Hearing)",
  },
  { id: "12", name: "Muscular Dystrophy", abbreviation: "Muscular Dystrophy" },
  { id: "13", name: "Dwarfism", abbreviation: "Dwarfism" },
  { id: "14", name: "Acid Attack Victim", abbreviation: "Acid Attack Victim" },
  { id: "15", name: "Parkinson disease", abbreviation: "Parkinson disease" },
  { id: "16", name: "Multiple Sclerosis", abbreviation: "Multiple Sclerosis" },
  { id: "17", name: "Thalassemia", abbreviation: "Thalassemia" },
  { id: "18", name: "Hemophilia", abbreviation: "Hemophilia" },
  {
    id: "19",
    name: "Sickle Cell disease",
    abbreviation: "Sickle Cell disease",
  },
  {
    id: "20",
    name: "Autism Spectrum Disorder",
    abbreviation: "Autism Spectrum Disorder",
  },
  {
    id: "21",
    name: "Chronic Neurological conditions",
    abbreviation: "Chronic Neurological conditions",
  },
  {
    id: "22",
    name: "Multiple Disabililties including Deaf, Blindess",
    abbreviation: "Multiple Disabililties including Deaf, Blindess",
  },
  { id: "23", name: "Down Syndrome", abbreviation: "Down Syndrome" },
  { id: "24", name: "Epilepsy", abbreviation: "Epilepsy" },
  { id: "25", name: "Spinal Cord Injury", abbreviation: "Spinal Cord Injury" },
  { id: "26", name: "Others", abbreviation: "Others" },
];

const uniqueDisabilities = disabilities.filter(
  (d, i, a) => a.findIndex((x) => x.name === d.name) === i
);

export default function Postajob({ modalIsOpen, closeModal, selectedJob }) {
  const [work_mode, setWorkmode] = useState("");
  const [company_name, setCompanyName] = useState("");
  const [job_title, setJobrole] = useState("");
  const [employment_type, setJobtype] = useState("");
  const [department, setDepartment] = useState("");
  const [industry, setindustry] = useState("");
  const [state, setState] = useState("");
  const [disability, setdisability] = useState([]); // up to 5 selected types
  const [deptOther, setDeptOther] = useState(false);
  const [industryOther, setIndustryOther] = useState(false);
  const [companywebsite, setcompanywebsite] = useState("");
  const [experience_required, setExperiencerequired] = useState("");
  const [salary_offered, setSalary] = useState("");
  const [skills, setRTS] = useState("");
  const [location, setLocation] = useState("");
  const [description, setJobdescription] = useState("");
  const [notice_period, setNoticeperiod] = useState("");
  const [number_of_positions, setNofPositions] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [qualification_required, setQualification] = useState("");
  const [jobid, setJobid] = useState("");
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const clr = (k) => setErrors((p) => (p[k] ? { ...p, [k]: undefined } : p));
  const showErrors = (e) => {
    setErrors(e);
    setTimeout(() => {
      const el = document.querySelector(".pj-field.has-error input, .pj-field.has-error select, .pj-field.has-error textarea");
      if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); el.focus({ preventScroll: true }); }
    }, 50);
  };
  
  useEffect(() => {
    setErrors({});
    if (selectedJob) {
      setIsEditing(true);
      setJobid(selectedJob.code);
      setCompanyName(selectedJob.company_name);
      setJobrole(selectedJob.job_title);
      setDepartment(selectedJob.department);
      setDeptOther(!!selectedJob.department && !departments.some((d) => d.abbreviation === selectedJob.department));
      setSalary(selectedJob.salary_offered);
      setLocation(selectedJob.location);
      setJobtype(selectedJob.employment_type);
      setindustry(selectedJob.industry);
      setIndustryOther(!!selectedJob.industry && !industries.some((i) => i.abbreviation === selectedJob.industry));
      setState(selectedJob.state);
      setRTS(selectedJob.skills);
      setQualification(selectedJob.qualif);
      setNofPositions(selectedJob.number_of_positions);
      setExperiencerequired(selectedJob.experience_required);
      setWorkmode(selectedJob.work_mode);
      setcompanywebsite(selectedJob.company_website);
      setQualification(selectedJob.qualification_required)
      setdisability(
        String(selectedJob.disability_eligible || "")
          .split(",").map((x) => x.trim()).filter(Boolean).slice(0, MAX_DISABILITIES)
      );
      setNoticeperiod(selectedJob.notice_period);
      setJobdescription(selectedJob.description);
    } else {
      setIsEditing(false); 
      setJobid("");
      setCompanyName("");
      setJobrole("");
      setDepartment("");
      setSalary("");
      setLocation("");
      setJobtype("");
      setindustry("");
      setState("");
      setRTS("");
      setNofPositions("");
      setQualification("")
      setExperiencerequired("");
      setWorkmode("");
      setcompanywebsite("");
      setdisability([]);
      setDeptOther(false);
      setIndustryOther(false);
      setQualification("");
      setNoticeperiod("");
      setJobdescription("");
    }
  }, [selectedJob]);

  const handleNext = () => {
    const e = {};
    const req = (v, k, label) => { if (!String(v ?? "").trim()) e[k] = `${label} is required.`; };
    req(company_name, "company_name", "Company name");
    req(job_title, "job_title", "Job role");
    req(department, "department", deptOther ? "Other department" : "Department");
    req(salary_offered, "salary_offered", "Salary");
    req(location, "location", "Location");
    req(employment_type, "employment_type", "Job type");
    req(industry, "industry", industryOther ? "Other industry" : "Industry");
    req(state, "state", "State");
    req(qualification_required, "qualification_required", "Qualification");
    req(number_of_positions, "number_of_positions", "Number of positions");
    req(experience_required, "experience_required", "Experience required");
    req(work_mode, "work_mode", "Work mode");
    req(companywebsite, "company_website", "Company website");
    if (!disability.length) e.disability_eligible = "Select at least one disability type.";
    req(notice_period, "notice_period", "Notice period");
    req(description, "description", "Job description");
    req(skills, "skills", "Required technology stack");

    if (!e.salary_offered && !/^[0-9]*\.?[0-9]+$/.test(String(salary_offered).trim())) e.salary_offered = "Salary can contain numbers only.";
    if (!e.number_of_positions && !/^\d+$/.test(String(number_of_positions).trim())) e.number_of_positions = "Number of positions can contain numbers only.";
    if (!e.company_website && !/^(https:\/\/www\.[a-zA-Z0-9-]+\.[a-zA-Z]{2,})(\/.*)?$/.test(String(companywebsite).trim()))
      e.company_website = "Use the format https://www.companyname.com";

    if (Object.keys(e).length) { showErrors(e); return; }
    setErrors({});
    setLoading(true);
    const payload = {
      qualification_required,
      company_name,
      employment_type,
      skills,
      industry,
      work_mode,
      state,
      location,
      description,
      salary_offered,
      department,
      disability_eligible: disability.join(", "),
      experience_required,
      company_website: companywebsite,
      number_of_positions,
      notice_period,
      job_title,
    };

    const config = {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    };

    if (isEditing) {
      
      axios
        .put(`${UPDATE_JOB}${jobid}/`, payload, config)
        .then((response) => {
          console.log("Job updated:", response);
          setSuccess(true);
          setTimeout(() => {
            window.location.reload();
          }, 500);
        })
        .catch((error) => {
          onServerError(error);
        })
        .finally(() => setLoading(false));
    } else {
      
      axios
        .post(`${CREATE_JOB}`, payload, config)
        .then((response) => {
          console.log("Job added:", response);
          setSuccess(true)
          setTimeout(() => {
            window.location.reload();
          }, 500);
        })
        .catch((error) => {
          onServerError(error);
        })
        .finally(() => setLoading(false));
    }

    // closeModal(); 
  };

  const onServerError = (error) => {
    const FIELDS = ["company_name","job_title","department","salary_offered","location","employment_type","industry","state","qualification_required","number_of_positions","experience_required","work_mode","company_website","disability_eligible","notice_period","description","skills"];
    const data = error && error.response && error.response.data;
    const out = {};
    const flat = (v) => Array.isArray(v) ? v.map(flat).join(" ") : v && typeof v === "object" ? Object.values(v).map(flat).join(" ") : String(v);
    const add = (k, m) => { if (m) out[k] = out[k] ? `${out[k]} ${m}` : m; };
    if (data && typeof data === "object" && !Array.isArray(data)) {
      Object.entries(data).forEach(([k, v]) => add(FIELDS.includes(k) ? k : "job_title", flat(v)));
    } else if (typeof data === "string" && data.length < 300 && !/<html/i.test(data)) {
      add("job_title", data);
    }
    if (!Object.keys(out).length)
      add("job_title", !error.response ? "Cannot reach the server. Please check your internet connection and try again." : "Could not save the job. Please review the details and try again.");
    showErrors(out);
  };
  const closeSuccessModal = () => {
    setSuccess(false);
    closeModal();
  };

  return (
    <>
      <PurpleDialog
        open={!!modalIsOpen}
        onClose={(e, reason) => {
          if (reason === "backdropClick") return; // keep the form open on outside clicks
          closeModal();
        }}
        title={isEditing ? "Edit Job" : "Add Job"}
        icon={isEditing ? <EditIcon /> : <WorkOutlineIcon />}
        width={940}
        loading={loading}
        actions={
          <>
            <button type="button" className="jd-btn jd-btn-outline" onClick={closeModal}>
              <CloseIcon /> Close
            </button>
            <button type="button" className="jd-btn jd-btn-fill" onClick={handleNext}>
              <CheckIcon /> {isEditing ? "Update" : "Save"}
            </button>
          </>
        }
      >
        <div className="pj-grid">
          <Field label="Company Name" error={errors.company_name}>
            <input type="text" placeholder="Company Name" value={company_name} onChange={(e) => { setCompanyName(e.target.value); clr("company_name"); }} />
          </Field>
          <Field label="Job Role" error={errors.job_title}>
            <input type="text" placeholder="Job Role" value={job_title} onChange={(e) => { setJobrole(e.target.value); clr("job_title"); }} />
          </Field>
          <Field label="Department" error={errors.department}>
            <select
              value={deptOther ? OTHER : department}
              onChange={(e) => {
                if (e.target.value === OTHER) { setDeptOther(true); setDepartment(""); }
                else { setDeptOther(false); setDepartment(e.target.value); }
                clr("department");
              }}
            >
              <option value="" disabled hidden>Select Department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.abbreviation}>{d.name}</option>
              ))}
              <option value={OTHER}>Other</option>
            </select>
            {deptOther && (
              <input type="text" placeholder="Enter department" style={{ marginTop: 8 }} value={department}
                onChange={(e) => { setDepartment(e.target.value); clr("department"); }} />
            )}
          </Field>

          <Field label="Salary" error={errors.salary_offered}>
            <input type="text" placeholder="Salary" value={salary_offered} onChange={(e) => { setSalary(e.target.value); clr("salary_offered"); }} />
          </Field>
          <Field label="Location" error={errors.location}>
            <input type="text" placeholder="Location" value={location} onChange={(e) => { setLocation(e.target.value); clr("location"); }} />
          </Field>
          <Field label="Job Type" error={errors.employment_type}>
            <select value={employment_type} onChange={(e) => { setJobtype(e.target.value); clr("employment_type"); }}>
              <option value="" disabled hidden>Select Job Type</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="freelance">Freelance</option>
              <option value="temporary">Temporary</option>
              <option value="internship">Internship</option>
            </select>
          </Field>

          <Field label="Industry" error={errors.industry}>
            <select
              value={industryOther ? OTHER : industry}
              onChange={(e) => {
                if (e.target.value === OTHER) { setIndustryOther(true); setindustry(""); }
                else { setIndustryOther(false); setindustry(e.target.value); }
                clr("industry");
              }}
            >
              <option value="" disabled hidden>Select Industry</option>
              {industries.map((i) => (
                <option key={i.id} value={i.abbreviation}>{i.name}</option>
              ))}
              <option value={OTHER}>Other</option>
            </select>
            {industryOther && (
              <input type="text" placeholder="Enter industry" style={{ marginTop: 8 }} value={industry}
                onChange={(e) => { setindustry(e.target.value); clr("industry"); }} />
            )}
          </Field>
          <Field label="State" error={errors.state}>
            <input type="text" placeholder="State" value={state} onChange={(e) => { setState(e.target.value); clr("state"); }} />
          </Field>
          <Field label="Qualification" error={errors.qualification_required}>
            <select value={qualification_required} onChange={(e) => { setQualification(e.target.value); clr("qualification_required"); }}>
              <option value="" disabled hidden>Select Qualification</option>
              {qualifications.map((q) => (
                <option key={q.id} value={q.abbreviation}>{q.name}</option>
              ))}
            </select>
          </Field>

          <Field label="Number of Positions" error={errors.number_of_positions}>
            <input type="text" placeholder="Number of Positions" value={number_of_positions} onChange={(e) => { setNofPositions(e.target.value); clr("number_of_positions"); }} />
          </Field>
          <Field label="Experience Required" error={errors.experience_required}>
            <input type="text" placeholder="Experience Required" value={experience_required} onChange={(e) => { setExperiencerequired(e.target.value); clr("experience_required"); }} />
          </Field>
          <Field label="Work Mode" error={errors.work_mode}>
            <select value={work_mode} onChange={(e) => { setWorkmode(e.target.value); clr("work_mode"); }}>
              <option value="" disabled hidden>Select Mode of Work</option>
              <option>On-site</option>
              <option>Remote</option>
              <option>Hybrid</option>
            </select>
          </Field>

          <Field label="Company Website" error={errors.company_website}>
            <input type="text" placeholder="https://www.companyname.com" value={companywebsite} onChange={(e) => { setcompanywebsite(e.target.value); clr("company_website"); }} />
          </Field>
          <Field label={`Disability Type (select up to ${MAX_DISABILITIES})`} error={errors.disability_eligible}>
            <select
              value=""
              disabled={disability.length >= MAX_DISABILITIES}
              onChange={(e) => {
                const v = e.target.value;
                if (v && !disability.includes(v) && disability.length < MAX_DISABILITIES) setdisability([...disability, v]);
                clr("disability_eligible");
              }}
            >
              <option value="" disabled hidden>
                {disability.length >= MAX_DISABILITIES ? "Maximum 5 selected" : `Add disability type (${disability.length}/${MAX_DISABILITIES})`}
              </option>
              {uniqueDisabilities.filter((d) => !disability.includes(d.abbreviation)).map((d) => (
                <option key={d.id + d.name} value={d.abbreviation}>{d.name}</option>
              ))}
            </select>
            {disability.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                {disability.map((d) => (
                  <span key={d} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 14, background: "#eef1f8", border: "1px solid #c9d1e6", fontSize: "0.8rem" }}>
                    {d}
                    <button type="button" aria-label={`Remove ${d}`} onClick={() => setdisability(disability.filter((x) => x !== d))}
                      style={{ border: "none", background: "none", cursor: "pointer", fontSize: "1rem", lineHeight: 1, padding: 0 }}>×</button>
                  </span>
                ))}
              </div>
            )}
          </Field>
          <Field label="Notice Period" error={errors.notice_period}>
            <input type="text" placeholder="Notice Period" value={notice_period} onChange={(e) => { setNoticeperiod(e.target.value); clr("notice_period"); }} />
          </Field>
        </div>

        <div className="pj-grid pj-two">
          <Field label="Job Description" error={errors.description}>
            <textarea rows="3" placeholder="Job Description" value={description} onChange={(e) => { setJobdescription(e.target.value); clr("description"); }} />
          </Field>
          <Field label="Required Technology Stack" error={errors.skills}>
            <textarea rows="3" placeholder="Required Technology Stack" value={skills} onChange={(e) => { setRTS(e.target.value); clr("skills"); }} />
          </Field>
        </div>
      </PurpleDialog>

      <CenterPopup
        open={success}
        severity="success"
        title={isEditing ? "Job Updated Successfully!" : "Job Created Successfully!"}
        message={`Your job has been ${isEditing ? "updated" : "created"} successfully.`}
        onClose={closeSuccessModal}
      />
    </>
  );
}