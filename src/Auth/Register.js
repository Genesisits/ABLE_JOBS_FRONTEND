import React, { useState, useRef, useEffect } from "react";
import "./register.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Dialog,
  DialogActions,
  DialogContent,
  MenuItem,
  Grid,
  Chip,
  Checkbox,
  Autocomplete,
  Box,
  Stepper,
  Step,
  StepLabel,
  StepConnector,
  Button,
  Typography,
  CircularProgress,
  FormControlLabel,
} from "@mui/material";
import { stepConnectorClasses } from "@mui/material/StepConnector";
import { styled } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import Check from "@mui/icons-material/Check";
import PropTypes from "prop-types";
import { CenterPopup } from "../components/notify/Notify";
import { REGISTER } from "../endpoints";
import VideoResumeField from "../components/Employee/VideoResumeField";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DescriptionIcon from "@mui/icons-material/Description";
import CloseIcon from "@mui/icons-material/Close";
import {
  RegDialogTitle,
  RegField,
  RegSelect,
  RegPassword,
  RegDate,
  RegChoice,
  I,
  useIsMobile,
} from "./FormParts";
import { V, clean, toISODate, useFieldErrors, parseServerError, focusFirstError } from "./validation";

/* ----------------------------- stepper look ----------------------------- */
const QontoConnector = styled(StepConnector)(() => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 10,
    left: "calc(-50% + 16px)",
    right: "calc(50% + 16px)",
  },
  [`&.${stepConnectorClasses.active}`]: { [`& .${stepConnectorClasses.line}`]: { borderColor: "#784af4" } },
  [`&.${stepConnectorClasses.completed}`]: { [`& .${stepConnectorClasses.line}`]: { borderColor: "#784af4" } },
  [`& .${stepConnectorClasses.line}`]: { borderColor: "#eaeaf0", borderTopWidth: 3, borderRadius: 1 },
}));

const QontoStepIconRoot = styled("div")(({ ownerState }) => ({
  color: ownerState && ownerState.active ? "#0b2a6f" : "#c5d0ea",
  display: "flex",
  height: 22,
  alignItems: "center",
  "& .QontoStepIcon-completedIcon": { color: "#784af4", zIndex: 1, fontSize: 18 },
  "& .QontoStepIcon-circle": { width: 8, height: 8, borderRadius: "50%", backgroundColor: "currentColor" },
}));

function QontoStepIcon(props) {
  const { active, completed, className } = props;
  return (
    <QontoStepIconRoot ownerState={{ active }} className={className}>
      {completed ? <Check className="QontoStepIcon-completedIcon" /> : <div className="QontoStepIcon-circle" />}
    </QontoStepIconRoot>
  );
}
QontoStepIcon.propTypes = {
  active: PropTypes.bool,
  className: PropTypes.string,
  completed: PropTypes.bool,
};

const steps = ["Basic Details", "Education", "Work Experience", "Skills", "Special Considerations", "Resume"];
const MAX_PDF_BYTES = 5 * 1024 * 1024;

/* ------------------------------- option lists ------------------------------ */
const allstates = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli", "Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Pondicherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
];

/* value = what is saved (unchanged), name = what the person sees */
const disabilities = [
  { value: "Blindness", name: "Blindness" },
  { value: "Low vision", name: "Low vision" },
  { value: "Leprosoy cured persons", name: "Leprosy cured persons" },
  { value: "Locomotor Disability", name: "Locomotor Disability" },
  { value: "Intellectual Disability", name: "Intellectual Disability" },
  { value: "Cerebral Palsy", name: "Cerebral Palsy" },
  { value: "Specific Learning Disabilities", name: "Specific Learning Disabilities" },
  { value: "Mental Illness", name: "Mental Illness" },
  { value: "Speech and Language disability", name: "Speech and Language disability" },
  { value: "Hearing Impairment(Deaf and Hard of Hearing)", name: "Hearing Impairment (Deaf and Hard of Hearing)" },
  { value: "Muscular Dystrophy", name: "Muscular Dystrophy" },
  { value: "Dwarfism", name: "Dwarfism" },
  { value: "Acid Attack Victim", name: "Acid Attack Victim" },
  { value: "Parkinson disease", name: "Parkinson's disease" },
  { value: "Multiple Sclerosis", name: "Multiple Sclerosis" },
  { value: "Thalassemia", name: "Thalassemia" },
  { value: "Hemophilia", name: "Hemophilia" },
  { value: "Sickle Cell disease", name: "Sickle Cell disease" },
  { value: "Autism Spectrum Disorder", name: "Autism Spectrum Disorder" },
  { value: "Chronic Neurological conditions", name: "Chronic Neurological conditions" },
  { value: "Multiple Disabililties including Deaf, Blindess", name: "Multiple disabilities including Deaf-Blindness" },
  { value: "Down Syndrome", name: "Down Syndrome" },
  { value: "Epilepsy", name: "Epilepsy" },
  { value: "Spinal Cord Injury", name: "Spinal Cord Injury" },
  { value: "Others", name: "Others" },
];

/* Specialization choices for every education level.  "Other" opens a text box. */
const OTHER = "Other";
const SPECIALIZATIONS = {
  SSC: ["SSC (State Board)", "CBSE", "ICSE", "NIOS (Open School)", "IGCSE / IB"],
  Intermediate: [
    "MPC (Maths, Physics, Chemistry)", "BiPC (Biology, Physics, Chemistry)", "MEC (Maths, Economics, Commerce)",
    "CEC (Civics, Economics, Commerce)", "HEC (History, Economics, Civics)", "Vocational", "CBSE (Class 12)", "NIOS (Class 12)",
  ],
  Diploma: [
    "Computer Science / IT", "Electronics & Communication (ECE)", "Electrical & Electronics (EEE)", "Mechanical",
    "Civil", "Automobile", "Pharmacy", "Hotel Management", "Fashion / Interior Design",
  ],
  ITI: [
    "Electrician", "Fitter", "Welder", "Turner", "Machinist", "Mechanic (Motor Vehicle)",
    "Mechanic (Diesel)", "Plumber", "COPA (Computer Operator)", "Draughtsman (Civil / Mechanical)", "Wireman",
  ],
  "B.Tech/BE/Degree": [
    "Computer Science (CSE)", "Information Technology (IT)", "Electronics & Communication (ECE)", "Electrical (EEE)",
    "Mechanical", "Civil", "B.Sc", "B.Com", "BA", "BBA", "BCA", "B.Pharmacy",
  ],
  "M.Tech/PG": ["M.Tech", "MBA", "MCA", "M.Sc", "M.Com", "MA", "M.Pharmacy"],
  Doctorate: ["Engineering", "Science", "Management", "Arts / Humanities", "Medicine"],
};
const specLabel = (level) =>
  level === "SSC" ? "Board" : level === "ITI" ? "Trade" : level === "Intermediate" ? "Group / Stream" : "Specialization";
const specHint = (level) =>
  level === "SSC" ? "Your board, e.g. CBSE or State" : level === "ITI" ? "Your ITI trade" : "Subject or stream";

const newEducation = (degree_level) => ({
  degree_level, college: "", percentage: "", field_of_study: "", spec_choice: "", startDate: null, endDate: null,
});
const newExperience = () => ({
  jobTitle: "", companyname: "", location: "", startDate: null, endDate: null, employmentType: "",
});

/* A row counts as "empty" when nothing has been typed in it. */
const isRowEmpty = (e) =>
  !e.spec_choice && !String(e.college).trim() && !String(e.percentage).trim() && !e.startDate && !e.endDate && !String(e.field_of_study).trim();

/* backend field name -> form field key */
const SERVER_FIELDS = {
  first_name: "fname",
  last_name: "lname",
  email: "email",
  password: "password",
  mobile_number: "mobile",
  state: "state",
  address: "address",
  skills: "skills",
  availability_of_work: "type",
  disability: "disability",
  disabilityPercentage: "disabilityPct",
  languages_known: "languages",
  resume: "resume",
  video_resume: "video",
};

/* which wizard step a field key lives on */
const stepOfKey = (k) => {
  if (k.startsWith("edu_")) return 1;
  if (k.startsWith("exp_") || k === "workStatus") return 2;
  if (k === "skills") return 3;
  if (["type", "disability", "disabilityPct", "languages"].includes(k)) return 4;
  if (["resume", "video"].includes(k)) return 5;
  return 0;
};

function Employeeregister({ open, onClose }) {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const scrollRef = useRef(null);

  const [isLoading, setisLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  // step 1
  const [userfname, setUserfname] = useState("");
  const [userlname, setUserlname] = useState("");
  const [useremail, setEmail] = useState("");
  const [userpassword, setPassword] = useState("");
  const [usermobile, setMobile] = useState("");
  const [state, setState] = useState("");
  const [useraddress, setAddress] = useState("");
  // step 2
  const [educations, setEducations] = useState([
    newEducation("SSC"),
    newEducation("Intermediate"),
    newEducation("Diploma"),
    newEducation("ITI"),
    newEducation("B.Tech/BE/Degree"),
    newEducation("M.Tech/PG"),
    newEducation("Doctorate"),
  ]);
  // step 3
  const [selectedOption, setSelectedOption] = useState("");
  const [experienceList, setExperienceList] = useState([newExperience()]);
  // step 4
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [inputValue, setInputValue] = useState("");
  // step 5
  const [type, setType] = useState("");
  const [disability, setDisability] = useState("");
  const [disabilitypercentage, setDisabilitypercentage] = useState("");
  const [languages_known, setLanguagesknow] = useState("");
  const [willingToRelocate, setWillingToRelocate] = useState(false);
  // step 6
  const [resumeFile, setResumeFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const pdfInputRef = useRef(null);

  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  /* ------------------------------ validation ------------------------------ */
  // Only the fields of the step being shown are checked.
  const pendingSkill = inputValue.trim();
  const getErrors = () => {
    const e = {};
    if (activeStep === 0) {
      e.fname = V.name(userfname, "First name");
      e.lname = V.name(userlname, "Last name");
      e.email = V.email(useremail);
      e.password = V.password(userpassword);
      e.mobile = V.mobile(usermobile);
      e.state = V.req(state, "State");
      e.address = V.min(useraddress, "Address", 5);
    }
    if (activeStep === 1) {
      educations.forEach((ed, i) => {
        if (i > 0 && isRowEmpty(ed)) return; // optional levels may stay empty
        e[`edu_${i}_college`] = V.req(ed.college, "School / college name");
        e[`edu_${i}_percentage`] = V.percent(ed.percentage, "Percentage");
        e[`edu_${i}_spec`] = ed.spec_choice === OTHER ? V.req(ed.field_of_study, "Specialization") : undefined;
        e[`edu_${i}_startDate`] = V.date(ed.startDate, "Start date");
        e[`edu_${i}_endDate`] =
          V.date(ed.endDate, "End date") ||
          (ed.startDate && ed.endDate && ed.endDate <= ed.startDate ? "End date must be after the start date." : undefined);
      });
    }
    if (activeStep === 2) {
      e.workStatus = !selectedOption ? "Please choose Fresher or Experienced." : undefined;
      if (selectedOption === "Experienced") {
        experienceList.forEach((x, i) => {
          e[`exp_${i}_jobTitle`] = V.req(x.jobTitle, "Job title");
          e[`exp_${i}_companyname`] = V.req(x.companyname, "Company name");
          e[`exp_${i}_location`] = V.req(x.location, "Location");
          e[`exp_${i}_startDate`] = V.date(x.startDate, "Start date");
          e[`exp_${i}_endDate`] =
            V.date(x.endDate, "End date") ||
            (x.startDate && x.endDate && x.endDate <= x.startDate ? "End date must be after the start date." : undefined);
          e[`exp_${i}_employmentType`] = V.req(x.employmentType, "Employment type");

          // a job must come after the studies: it cannot run at the same time as an education entry
          if (!e[`exp_${i}_startDate`] && !e[`exp_${i}_endDate`]) {
            const js = new Date(x.startDate), je = new Date(x.endDate);
            const clash = educations.find((ed) => {
              if (isRowEmpty(ed) || !ed.startDate || !ed.endDate) return false;
              const es = new Date(ed.startDate), ee = new Date(ed.endDate);
              return js < ee && je > es;
            });
            if (clash) {
              const f = (d) => new Date(d).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
              e[`exp_${i}_startDate`] = `This job overlaps your education (${f(clash.startDate)} - ${f(clash.endDate)}). Work experience must start after your studies end.`;
            }
          }
        });
      }
    }
    if (activeStep === 3) {
      e.skills = selectedSkills.length === 0 && !pendingSkill ? "Please add at least one skill." : undefined;
    }
    if (activeStep === 4) {
      e.type = V.req(type, "Availability of work");
      e.disability = V.req(disability, "Disability type");
      e.languages = V.req(languages_known, "Languages");
      e.disabilityPct = V.percent(disabilitypercentage, "Disability percentage", false);
    }
    if (activeStep === 5) {
      // the resume is mandatory - the account cannot be created without it
      e.resume = !resumeFile ? "Please upload your resume (PDF) to continue." : undefined;
    }
    return e;
  };
  const { errors, setErrors, clr, blur, submit } = useFieldErrors(getErrors);

  // always start a new step at the top, with no leftover banner
  useEffect(() => {
    if (scrollRef.current && scrollRef.current.scrollTo) scrollRef.current.scrollTo({ top: 0 });
  }, [activeStep]);

  /* ------------------------------- handlers ------------------------------- */
  const text = (setter, key, fmt = (v) => v) => (e) => { setter(fmt(e.target.value)); clr(key); };

  const changeEducation = (index, field, value) => {
    setEducations((list) =>
      list.map((ed, i) => {
        if (i !== index) return ed;
        const next = { ...ed, [field]: value };
        if (field === "startDate" && next.endDate && value && next.endDate <= value) next.endDate = null;
        return next;
      })
    );
    clr(`edu_${index}_${field}`);
    if (field === "startDate") clr(`edu_${index}_endDate`);
  };

  const changeExperience = (index, field, value) => {
    setExperienceList((list) =>
      list.map((x, i) => {
        if (i !== index) return x;
        const next = { ...x, [field]: value };
        if (field === "startDate" && next.endDate && value && next.endDate <= value) next.endDate = null;
        return next;
      })
    );
    clr(`exp_${index}_${field}`);
    if (field === "startDate") clr(`exp_${index}_endDate`);
  };
  /* Wrong level filled in?  Reset just that section to a blank one. */
  const clearEducation = (index) => {
    setEducations((list) => list.map((ed, i) => (i === index ? newEducation(ed.degree_level) : ed)));
    ["college", "percentage", "spec", "startDate", "endDate"].forEach((f) => clr(`edu_${index}_${f}`));
  };
  const addExperience = () => setExperienceList((l) => [...l, newExperience()]);
  const removeExperience = (index) => setExperienceList((l) => l.filter((_, i) => i !== index));

  // java, Java and JAVA are the same skill: keep the first spelling typed, drop the rest
  const dedupeSkills = (list) => {
    const seen = new Set();
    return list
      .map((s) => String(s).trim().replace(/\s+/g, " "))
      .filter((s) => {
        const k = s.toLowerCase();
        if (!s || seen.has(k)) return false;
        seen.add(k);
        return true;
      });
  };

  const addSkills = (list) => {
    setSelectedSkills((prev) => dedupeSkills([...prev, ...list]));
    clr("skills");
  };

  const pickResume = (file) => {
    if (!file) return;
    const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    if (!isPdf) return setErrors((p) => ({ ...p, resume: "Please choose a PDF file." }));
    if (file.size > MAX_PDF_BYTES) return setErrors((p) => ({ ...p, resume: "Resume is too large (max 5 MB)." }));
    setResumeFile(file);
    clr("resume");
  };
  const removeResume = () => {
    setResumeFile(null);
    if (pdfInputRef.current) pdfInputRef.current.value = "";
    clr("resume");
  };

  const handleNext = () => {
    if (!submit()) return;
    if (activeStep === 3 && pendingSkill) {
      addSkills([pendingSkill]);
      setInputValue("");
    }
    setActiveStep((s) => s + 1);
  };
  const handleBack = () => setActiveStep((s) => Math.max(0, s - 1));

  const handleSubmit = () => {
    if (isLoading) return;
    if (!submit()) return;

    // send only the education rows the person filled in (remember where each came from)
    const sentRows = educations.map((ed, i) => ({ ed, i })).filter(({ ed }) => !isRowEmpty(ed));

    setisLoading(true);
    const payload = {
      educations: sentRows.map(({ ed: { spec_choice, ...ed } }) => ({
        ...ed,
        college: ed.college.trim(),
        startDate: toISODate(ed.startDate),
        endDate: toISODate(ed.endDate),
      })),
      projects: [],
      job_experiences:
        selectedOption === "Experienced"
          ? experienceList.map((exp) => ({
              job_role: exp.jobTitle.trim(),
              company_name: exp.companyname.trim(),
              location: exp.location.trim(),
              start_date: toISODate(exp.startDate),
              end_date: toISODate(exp.endDate),
              employment_type: exp.employmentType,
            }))
          : [],
      first_name: userfname.trim(),
      last_name: userlname.trim(),
      email: useremail.trim(),
      password: userpassword,
      mobile_number: usermobile,
      country: "India",
      state: state,
      address: useraddress.trim(),
      skills: selectedSkills.toString(),
      availability_of_work: type,
      disability: disability,
      disabilityPercentage: disabilitypercentage,
      willing_to_relocate: willingToRelocate,
      languages_known: languages_known,
    };

    // the form data goes as one JSON string; the resume files ride along beside it
    const body = new FormData();
    body.append("payload", JSON.stringify(payload));
    if (resumeFile) body.append("resume", resumeFile);
    if (videoFile) body.append("video_resume", videoFile);

    axios
      .post(`${REGISTER}`, body)
      .then(() => {
        setPopupMessage(`Your account has been created. Please check "${useremail.trim()}" for the next steps.`);
        setShowPopup(true);
        setTimeout(() => {
          setShowPopup(false);
          navigate("/login");
        }, 4000);
      })
      .catch((error) => {
        // Errors stay on the form. Map the server's complaint to the right field and
        // take the person to the step that holds it; anything else goes in the banner.
        const mapKey = (k) => {
          if (SERVER_FIELDS[k]) return SERVER_FIELDS[k];
          const ed = k.match(/^educations\.(\d+)\.(\w+)$/);
          if (ed && sentRows[+ed[1]]) {
            const f = { college: "college", percentage: "percentage", startDate: "startDate", endDate: "endDate" }[ed[2]];
            return f ? `edu_${sentRows[+ed[1]].i}_${f}` : undefined;
          }
          const ex = k.match(/^job_experiences\.(\d+)\.(\w+)$/);
          if (ex) {
            const f = { job_role: "jobTitle", company_name: "companyname", location: "location", start_date: "startDate", end_date: "endDate", employment_type: "employmentType" }[ex[2]];
            return f ? `exp_${ex[1]}_${f}` : undefined;
          }
          return undefined;
        };
        const { fields } = parseServerError(error, mapKey, "email");
        const keys = Object.keys(fields);
        if (keys.length) {
          setErrors((p) => ({ ...p, ...fields }));
          // stay where the person is if the error is on this step; only move
          // to another step when that is the only place the bad input lives
          const errSteps = keys.map(stepOfKey);
          setActiveStep(errSteps.includes(activeStep) ? activeStep : Math.min(...errSteps));
          focusFirstError();
        }
      })
      .finally(() => setisLoading(false));
  };

  /* -------------------------------- steps -------------------------------- */
  const today = new Date();
  const dayAfter = (d) => (d ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) : undefined);
  const futureLimit = new Date(today.getFullYear() + 8, 11, 31);

  const renderForm = () => {
    switch (activeStep) {
      /* ---------------------------- Step 1: basic details ---------------------------- */
      case 0:
        return (
          <div className="reg-step">
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <RegField label="First name" icon={I.person} required hint="Your first name" error={errors.fname}
                  value={userfname} onChange={text(setUserfname, "fname", clean.name)} onBlur={() => blur("fname")} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <RegField label="Last name" icon={I.person} required hint="Your last name" error={errors.lname}
                  value={userlname} onChange={text(setUserlname, "lname", clean.name)} onBlur={() => blur("lname")} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <RegField label="Email" type="email" icon={I.email} required hint="Email address used to sign in" error={errors.email}
                  value={useremail} onChange={text(setEmail, "email")} onBlur={() => blur("email")} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <RegPassword label="Password" required hint="At least 6 characters" error={errors.password}
                  value={userpassword} onChange={text(setPassword, "password")} onBlur={() => blur("password")} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <RegField label="Mobile Number" icon={I.phone} required hint="10-digit mobile number" error={errors.mobile}
                  inputProps={{ inputMode: "numeric", maxLength: 10 }}
                  value={usermobile} onChange={text(setMobile, "mobile", clean.digits)} onBlur={() => blur("mobile")} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <RegSelect label="State" icon={I.place} required hint="State you live in" error={errors.state}
                  value={state} onChange={text(setState, "state")}>
                  {allstates.map((name) => (
                    <MenuItem key={name} value={name}>{name}</MenuItem>
                  ))}
                </RegSelect>
              </Grid>
              <Grid item xs={12}>
                <RegField label="Address" required hint="Full postal address" error={errors.address}
                  value={useraddress} onChange={text(setAddress, "address")} onBlur={() => blur("address")}
                  multiline minRows={4} />
              </Grid>
            </Grid>
            <Typography variant="caption" className="reg-required-note">
              <span style={{ color: "#d32f2f" }}>*</span> Required fields
            </Typography>
          </div>
        );

      /* ------------------------------ Step 2: education ------------------------------ */
      case 1:
        return (
          <div className="reg-step education">
            {educations.map((ed, index) => (
              <div className="reg-row-card" key={ed.degree_level}>
                <div className="reg-row-title">
                  <span>{ed.degree_level}</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="reg-row-badge">{index === 0 ? "Required" : "Optional"}</span>
                    {!isRowEmpty(ed) && (
                      <Button className="reg-remove-btn" size="small"
                        startIcon={<DeleteOutlineIcon fontSize="small" />}
                        aria-label={`Clear ${ed.degree_level} details`}
                        onClick={() => clearEducation(index)}>
                        Clear
                      </Button>
                    )}
                  </span>
                </div>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={4}>
                    <RegField label="School / College Name" icon={I.school} required={index === 0}
                      hint="Name of your school or college" error={errors[`edu_${index}_college`]}
                      value={ed.college} onChange={(e) => changeEducation(index, "college", e.target.value)} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <RegField label="Percentage" icon={I.percent} required={index === 0}
                      hint="Marks obtained, in % (0 - 100)" error={errors[`edu_${index}_percentage`]}
                      inputProps={{ inputMode: "decimal" }}
                      value={ed.percentage} onChange={(e) => changeEducation(index, "percentage", clean.percent(e.target.value))} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <RegSelect label={specLabel(ed.degree_level)} icon={I.skills}
                      hint={specHint(ed.degree_level)} error={errors[`edu_${index}_spec`]}
                      value={ed.spec_choice}
                      onChange={(e) => {
                        const v = e.target.value;
                        changeEducation(index, "spec_choice", v);
                        changeEducation(index, "field_of_study", v === OTHER ? "" : v);
                        clr(`edu_${index}_spec`);
                      }}>
                      {(SPECIALIZATIONS[ed.degree_level] || []).map((o) => (
                        <MenuItem key={o} value={o}>{o}</MenuItem>
                      ))}
                      <MenuItem value={OTHER}>Other</MenuItem>
                    </RegSelect>
                  </Grid>
                  {ed.spec_choice === OTHER && (
                    <Grid item xs={12} sm={6} md={4}>
                      <RegField label={`Other ${specLabel(ed.degree_level).toLowerCase()}`} icon={I.skills} required
                        hint="Type your own" error={errors[`edu_${index}_spec`]}
                        value={ed.field_of_study}
                        onChange={(e) => {
                          changeEducation(index, "field_of_study", e.target.value.replace(/[^\p{L}\d\s.&/()+-]/gu, "").replace(/^\s+/, "").slice(0, 60));
                          clr(`edu_${index}_spec`);
                        }} />
                    </Grid>
                  )}
                  <Grid item xs={12} sm={6} md={4}>
                    <RegDate label="Start Date" required={index === 0} hint="Date you started"
                      error={errors[`edu_${index}_startDate`]} value={ed.startDate} maxDate={today}
                      onChange={(d) => changeEducation(index, "startDate", d)} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <RegDate label="End Date" required={index === 0} hint="Date you finished (or will finish)"
                      error={errors[`edu_${index}_endDate`]} value={ed.endDate}
                      minDate={dayAfter(ed.startDate)} maxDate={futureLimit}
                      openToDate={ed.startDate || undefined}
                      onChange={(d) => changeEducation(index, "endDate", d)} />
                  </Grid>
                </Grid>
              </div>
            ))}
            <Typography variant="caption" className="reg-required-note">
              <span style={{ color: "#d32f2f" }}>*</span> SSC details are required. Other levels (Intermediate, Diploma, ITI, Degree …) are optional,
              but if you start one, fill in all its fields.
            </Typography>
          </div>
        );

      /* --------------------------- Step 3: work experience --------------------------- */
      case 2:
        return (
          <div className="reg-step experienced">
            <RegChoice
              name="work-status"
              label="Work status"
              value={selectedOption}
              error={errors.workStatus}
              onChange={(v) => { setSelectedOption(v); clr("workStatus"); }}
              options={[
                { value: "Fresher", label: "Fresher", desc: "I am looking for my first job" },
                { value: "Experienced", label: "Experienced", desc: "I have worked before" },
              ]}
            />

            {selectedOption === "Experienced" &&
              experienceList.map((x, index) => (
                <div className="reg-row-card" key={index} style={{ marginTop: 16 }}>
                  <div className="reg-row-title">
                    <span>Experience {index + 1}</span>
                    {experienceList.length > 1 && (
                      <Button className="reg-remove-btn" size="small" startIcon={<DeleteOutlineIcon fontSize="small" />}
                        onClick={() => removeExperience(index)}>
                        Remove
                      </Button>
                    )}
                  </div>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={4}>
                      <RegField label="Job Title" icon={I.badge} required hint="Your role"
                        error={errors[`exp_${index}_jobTitle`]}
                        value={x.jobTitle} onChange={(e) => changeExperience(index, "jobTitle", e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <RegField label="Company Name" icon={I.company} required hint="Where you worked"
                        error={errors[`exp_${index}_companyname`]}
                        value={x.companyname} onChange={(e) => changeExperience(index, "companyname", e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <RegField label="Location" icon={I.place} required hint="City of the workplace"
                        error={errors[`exp_${index}_location`]}
                        value={x.location} onChange={(e) => changeExperience(index, "location", e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <RegDate label="Start Date" required hint="Date you joined"
                        error={errors[`exp_${index}_startDate`]} value={x.startDate} maxDate={today}
                        onChange={(d) => changeExperience(index, "startDate", d)} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <RegDate label="End Date" required hint="Date you left (today if you still work here)"
                        error={errors[`exp_${index}_endDate`]} value={x.endDate}
                        minDate={dayAfter(x.startDate)} maxDate={today}
                        openToDate={x.startDate || undefined}
                        onChange={(d) => changeExperience(index, "endDate", d)} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <RegSelect label="Employment Type" icon={I.work} required hint="Kind of employment"
                        error={errors[`exp_${index}_employmentType`]}
                        value={x.employmentType} onChange={(e) => changeExperience(index, "employmentType", e.target.value)}>
                        <MenuItem value="Full-Time">Full-Time</MenuItem>
                        <MenuItem value="Part-Time">Part-Time</MenuItem>
                        <MenuItem value="Contract">Contract</MenuItem>
                        <MenuItem value="Internship">Internship</MenuItem>
                        <MenuItem value="Freelance">Freelance</MenuItem>
                      </RegSelect>
                    </Grid>
                  </Grid>
                  {index === experienceList.length - 1 && (
                    <Button className="reg-add-btn" startIcon={<AddIcon />} onClick={addExperience}>
                      Add another experience
                    </Button>
                  )}
                </div>
              ))}
            {selectedOption === "Experienced" && (
              <Typography variant="caption" className="reg-required-note">
                <span style={{ color: "#d32f2f" }}>*</span> Required for each experience entry
              </Typography>
            )}
          </div>
        );

      /* ------------------------------- Step 4: skills -------------------------------- */
      case 3:
        return (
          <div className="reg-step skills">
            <Autocomplete
              multiple
              freeSolo
              options={[]}
              forcePopupIcon={false}
              value={selectedSkills}
              onChange={(event, newValue) => {
                setSelectedSkills(dedupeSkills(newValue));
                clr("skills");
              }}
              renderTags={() => null}
              inputValue={inputValue}
              onInputChange={(event, v, reason) => {
                if (reason === "input" && v.includes(",")) {
                  // a comma finishes a skill
                  const parts = v.split(",");
                  addSkills(parts.slice(0, -1));
                  setInputValue(parts[parts.length - 1].replace(/^\s+/, ""));
                } else {
                  setInputValue(v);
                }
              }}
              renderInput={(params) => (
                <RegField
                  {...params}
                  label="Add or Select Skills"
                  required
                  placeholder="Type a skill and press Enter"
                  hint="Add at least one skill - press Enter or comma after each"
                  error={errors.skills}
                />
              )}
              sx={{ display: "block", width: "100%" }}
            />
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "14px" }}>
              {selectedSkills.map((skill) => (
                <Chip key={skill} label={skill} onDelete={() => setSelectedSkills((l) => l.filter((s) => s !== skill))} />
              ))}
            </Box>
          </div>
        );

      /* ------------------------- Step 5: special considerations ---------------------- */
      case 4:
        return (
          <div className="reg-step special-considerations">
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <RegSelect label="Availability of Work" icon={I.time} required hint="How you can work" error={errors.type}
                  value={type} onChange={text(setType, "type")}>
                  <MenuItem value="hybrid">Hybrid</MenuItem>
                  <MenuItem value="remote">Remote</MenuItem>
                  <MenuItem value="location-based">Location based</MenuItem>
                </RegSelect>
              </Grid>
              <Grid item xs={12} sm={6}>
                <RegSelect label="Disability" icon={I.access} required hint="Type of disability" error={errors.disability}
                  value={disability} onChange={text(setDisability, "disability")}>
                  {disabilities.map((d) => (
                    <MenuItem key={d.value} value={d.value}>{d.name}</MenuItem>
                  ))}
                </RegSelect>
              </Grid>
              <Grid item xs={12} sm={6}>
                <RegField label="Disability Percentage" icon={I.percent} hint="Percentage shown on your certificate (optional)"
                  error={errors.disabilityPct} inputProps={{ inputMode: "decimal" }}
                  value={disabilitypercentage} onChange={text(setDisabilitypercentage, "disabilityPct", clean.percent)}
                  onBlur={() => blur("disabilityPct")} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <RegField label="Languages Known" icon={I.language} required hint="Separate languages with commas" error={errors.languages}
                  value={languages_known} onChange={text(setLanguagesknow, "languages", clean.list)} onBlur={() => blur("languages")} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <div className="reg-check">
                  <FormControlLabel
                    control={<Checkbox checked={willingToRelocate} onChange={(e) => setWillingToRelocate(e.target.checked)} />}
                    label="Willing to relocate"
                  />
                </div>
              </Grid>
            </Grid>
            <Typography variant="caption" className="reg-required-note">
              <span style={{ color: "#d32f2f" }}>*</span> Required fields
            </Typography>
          </div>
        );
      /* ------------------------------ Step 6: resume ------------------------------ */
      case 5:
        return (
          <div className="reg-step">
            <Grid container spacing={2}>
              <Grid item xs={12} className="reg-resume-field">
                <Typography sx={{ fontWeight: 600, mb: 0.5 }}>Resume (PDF) <span style={{ color: "#d32f2f" }}>*</span></Typography>
                <input
                  ref={pdfInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  style={{ display: "none" }}
                  onChange={(e) => { pickResume(e.target.files[0]); e.target.value = ""; }}
                />
                {!resumeFile ? (
                  <Button variant="outlined" startIcon={<UploadFileIcon />} onClick={() => pdfInputRef.current && pdfInputRef.current.click()}>
                    Choose resume (PDF)
                  </Button>
                ) : (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, p: 1, border: "1px solid #ccc", borderRadius: 1 }}>
                    <DescriptionIcon color="primary" />
                    <Typography variant="body2" sx={{ flex: 1, wordBreak: "break-all" }}>
                      {resumeFile.name} · {(resumeFile.size / (1024 * 1024)).toFixed(2)} MB
                    </Typography>
                    <Button size="small" onClick={removeResume} aria-label="Remove resume" startIcon={<CloseIcon fontSize="small" />}>
                      Remove
                    </Button>
                  </Box>
                )}
                <Typography variant="caption" className={errors.resume ? "reg-hint reg-hint-error" : "reg-hint"} role={errors.resume ? "alert" : undefined} sx={{ mt: 0.5 }}>
                  {errors.resume || "PDF only, up to 5 MB."}
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography sx={{ fontWeight: 600, mb: 0.5 }}>Video resume</Typography>
                <VideoResumeField
                  value={videoFile}
                  onChange={(f) => { setVideoFile(f); clr("video"); }}
                  onError={(m) => setErrors((p) => ({ ...p, video: m }))}
                />
                {errors.video && (
                  <Typography variant="caption" sx={{ display: "block", mt: 0.5, color: "#d32f2f" }}>{errors.video}</Typography>
                )}
              </Grid>
            </Grid>
            <Typography variant="caption" className="reg-required-note">
              Both are optional. You can also add them later from your profile.
            </Typography>
          </div>
        );
      default:
        return null;
    }
  };

  const isLastStep = activeStep === steps.length - 1;

  return (
    <Dialog open={!!open} onClose={onClose} maxWidth="md" fullWidth fullScreen={isMobile}>
      <RegDialogTitle onClose={onClose}>Employee Registration</RegDialogTitle>

      {isLoading && (
        <div className="full-page-spinner">
          <CircularProgress color="primary" size={50} />
        </div>
      )}

      {/* success only - errors are always shown inside the form */}
      <CenterPopup
        open={showPopup}
        severity="success"
        title="Registration successful"
        message={popupMessage}
        onClose={() => setShowPopup(false)}
      />

      <DialogContent className="reg-content reg-wizard" ref={scrollRef}>
        <Stepper alternativeLabel activeStep={activeStep} connector={<QontoConnector />} className="reg-stepper">
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel StepIconComponent={QontoStepIcon}>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <Typography className="reg-step-count">
          Step {activeStep + 1} of {steps.length}
        </Typography>
        {renderForm()}
      </DialogContent>

      <DialogActions className="reg-actions reg-wizard-actions">
        <Button color="inherit" disabled={activeStep === 0} onClick={handleBack} className="reg-btn-back">
          Back
        </Button>
        {isLastStep && <Button onClick={onClose} color="secondary">Cancel</Button>}
        <Button onClick={isLastStep ? handleSubmit : handleNext} color="primary" disabled={isLoading}>
          {isLastStep ? "Submit" : "Next"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default Employeeregister;