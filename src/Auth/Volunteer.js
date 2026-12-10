import React, { useState } from "react";
import {
  Grid,
  Dialog,
  DialogActions,
  DialogContent,
  Button,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import axios from "axios";
import { VOLUNTEER_REGISTER } from "../endpoints";
import { CenterPopup } from "../components/notify/Notify";
import { useNavigate } from "react-router-dom";
import {
  RegDialogTitle,
  RegField,
  RegSelect,
  RegPassword,
  RegFile,
  I,
  useIsMobile,
} from "./FormParts";
import countryStateData from "./countryStateData";
import { V, clean, useFieldErrors, parseServerError, focusFirstError } from "./validation";

const DOC_TYPES = ".pdf,.jpg,.jpeg,.png";
const RESUME_TYPES = ".pdf,.doc,.docx";
const MAX_FILE_BYTES = 5 * 1024 * 1024;

/* returns a message when the file is the wrong type or too big, otherwise undefined */
const fileProblem = (file, types, label) => {
  const ext = "." + (file.name.split(".").pop() || "").toLowerCase();
  if (!types.split(",").includes(ext)) {
    return `${label} must be ${types.replace(/\./g, "").split(",").join(", ").toUpperCase()}.`;
  }
  if (file.size > MAX_FILE_BYTES) return `${label} is too large (max 5 MB).`;
  return undefined;
};

/* backend field name -> form field key, so server messages land under the right field */
const SERVER_FIELDS = {
  first_name: "fname",
  last_name: "lname",
  email: "email",
  password: "password",
  mobile_number: "mobile",
  address: "address",
  country: "country",
  state: "state",
  qualification: "qualification",
  purpose: "purpose",
  no_of_hours: "hours",
  aadhaar_card: "aadhaar",
  pan_card: "pan",
  resume: "resume",
};

function Volunteer({ open, onClose }) {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [userfname, setUserfname] = useState("");
  const [userlname, setUserlname] = useState("");
  const [useremail, setEmail] = useState("");
  const [usermobile, setMobile] = useState("");
  const [useraddress, setAddress] = useState("");
  const [userpassword, setPassword] = useState("");
  // country / state are plain strings (the names chosen in the drop-downs)
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [states, setStates] = useState([]);
  const [resume, setResume] = useState(null);
  const [Adhar, setAadhar] = useState(null);
  const [pancard, setPancard] = useState(null);
  const [purpose, setPurpose] = useState("");
  const [qualification, setQualification] = useState("");
  const [no_of_hours, setNOH] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  const getErrors = () => ({
    fname: V.name(userfname, "First name"),
    lname: V.name(userlname, "Last name"),
    email: V.email(useremail),
    password: V.password(userpassword),
    mobile: V.mobile(usermobile),
    hours: V.num(no_of_hours, "Number of hours", 1, 999),
    qualification: V.req(qualification, "Qualification"),
    country: V.req(country, "Country"),
    state: V.req(state, "State"),
    pan: V.file(pancard, "PAN card"),
    aadhaar: V.file(Adhar, "Aadhaar card"),
    resume: V.file(resume, "resume"),
    address: V.min(useraddress, "Address", 5),
    purpose: V.min(purpose, "Purpose", 5),
  });
  const { errors, setErrors, clr, chg, blur, submit } = useFieldErrors(getErrors);

  // a wrong / oversized file is refused right here, with the message under that input
  const pickDoc = (key, setter, types, label) => (f) => {
    const bad = f ? fileProblem(f, types, label) : undefined;
    if (bad) {
      setter(null);
      setErrors((p) => ({ ...p, [key]: bad }));
      return;
    }
    setter(f);
    clr(key);
  };

  const handleCountryChange = (e) => {
    const value = e.target.value;
    setCountry(value);
    setStates(countryStateData[value] || []);
    setState("");
    clr("country");
    clr("state");
  };

  const handleSubmit = () => {
    if (loading) return;
    if (!submit()) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("first_name", userfname.trim());
    formData.append("last_name", userlname.trim());
    formData.append("email", useremail.trim());
    formData.append("password", userpassword);
    formData.append("mobile_number", usermobile);
    formData.append("address", useraddress.trim());
    formData.append("country", country);
    formData.append("state", state);
    formData.append("qualification", qualification);
    formData.append("purpose", purpose.trim());
    formData.append("no_of_hours", no_of_hours);
    formData.append("aadhaar_card", Adhar);
    formData.append("pan_card", pancard);
    formData.append("resume", resume);
    axios
      .post(`${VOLUNTEER_REGISTER}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then(() => {
        setPopupMessage(`Your volunteer account has been created. Please check "${useremail.trim()}" for the next steps.`);
        setShowPopup(true);
        setTimeout(() => {
          setShowPopup(false);
          navigate("/login");
        }, 4000);
      })
      .catch((error) => {
        // Errors stay on the form: under the field the server complained about,
        // or in the banner at the top when it is not about one field.
        const { fields } = parseServerError(error, SERVER_FIELDS, "email");
        if (Object.keys(fields).length) {
          setErrors((p) => ({ ...p, ...fields }));
          focusFirstError();
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <Dialog open={!!open} onClose={onClose} maxWidth="md" fullWidth fullScreen={isMobile}>
      <RegDialogTitle onClose={onClose}>Volunteer Registration</RegDialogTitle>

      {loading && (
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

      <DialogContent className="reg-content">
        <Grid container spacing={2}>
          {/* Account */}
          <Grid item xs={12} sm={6} md={4}>
            <RegField
              label="First name"
              icon={I.person}
              hint="Your first name"
              value={userfname}
              onChange={chg(setUserfname, "fname", clean.name)} onBlur={() => blur("fname")} error={errors.fname}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegField
              label="Last name"
              icon={I.person}
              hint="Your last name"
              value={userlname}
              onChange={chg(setUserlname, "lname", clean.name)} onBlur={() => blur("lname")} error={errors.lname}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegField
              label="Email"
              type="email"
              icon={I.email}
              hint="Email address used to sign in"
              value={useremail}
              onChange={chg(setEmail, "email")} onBlur={() => blur("email")} error={errors.email}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegPassword
              label="Password"
              hint="At least 6 characters"
              value={userpassword}
              onChange={chg(setPassword, "password")} onBlur={() => blur("password")} error={errors.password}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegField
              label="Mobile Number"
              icon={I.phone}
              hint="10-digit mobile number" inputProps={{ inputMode: "numeric", maxLength: 10 }}
              value={usermobile}
              onChange={chg(setMobile, "mobile", clean.digits)} onBlur={() => blur("mobile")} error={errors.mobile}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegField
              label="Number Of Hours"
              icon={I.time}
              hint="Hours you can volunteer" inputProps={{ inputMode: "numeric", maxLength: 3 }}
              value={no_of_hours}
              onChange={chg(setNOH, "hours", clean.hours)} onBlur={() => blur("hours")} error={errors.hours}
            />
          </Grid>

          {/* Qualification & location */}
          <Grid item xs={12} sm={6} md={4}>
            <RegSelect
              label="Qualification"
              icon={I.school}
              hint="Highest qualification"
              value={qualification}
              onChange={chg(setQualification, "qualification")} onBlur={() => blur("qualification")} error={errors.qualification}
            >
              <MenuItem value="10th equivalent">10th / Equivalent</MenuItem>
              <MenuItem value="12th equivalent">12th / Equivalent</MenuItem>
              <MenuItem value="degree equivalent">Degree / Equivalent</MenuItem>
            </RegSelect>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegSelect
              label="Country"
              icon={I.country}
              hint="Country you live in"
              value={country}
              onChange={handleCountryChange} error={errors.country}
            >
              {Object.keys(countryStateData).map((countryName) => (
                <MenuItem key={countryName} value={countryName}>
                  {countryName}
                </MenuItem>
              ))}
            </RegSelect>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegSelect
              label="State"
              icon={I.place}
              hint={country ? "State / province" : "Select a country first"}
              value={state}
              onChange={chg(setState, "state")} error={errors.state}
              disabled={!country}
            >
              {states.map((stateName) => (
                <MenuItem key={stateName} value={stateName}>
                  {stateName}
                </MenuItem>
              ))}
            </RegSelect>
          </Grid>

          {/* Documents */}
          <Grid item xs={12} sm={6} md={4}>
            <RegFile label="PAN Card" required hint="PDF, JPG or PNG, max 5 MB" accept={DOC_TYPES}
              value={pancard} onChange={pickDoc("pan", setPancard, DOC_TYPES, "PAN card")} error={errors.pan} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegFile label="Aadhaar Card" required hint="PDF, JPG or PNG, max 5 MB" accept={DOC_TYPES}
              value={Adhar} onChange={pickDoc("aadhaar", setAadhar, DOC_TYPES, "Aadhaar card")} error={errors.aadhaar} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegFile label="Resume" required hint="PDF, DOC or DOCX, max 5 MB" accept={RESUME_TYPES}
              value={resume} onChange={pickDoc("resume", setResume, RESUME_TYPES, "Resume")} error={errors.resume} />
          </Grid>

          {/* Address & purpose */}
          <Grid item xs={12} sm={6}>
            <RegField
              label="Address"
              hint="Full postal address"
              value={useraddress}
              onChange={chg(setAddress, "address")} onBlur={() => blur("address")} error={errors.address}
              multiline
              minRows={3}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <RegField
              label="Purpose"
              hint="Why you want to volunteer"
              value={purpose}
              onChange={chg(setPurpose, "purpose")} onBlur={() => blur("purpose")} error={errors.purpose}
              multiline
              minRows={3}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions className="reg-actions">
        <Button onClick={onClose} color="secondary">
          Cancel
        </Button>
        <Button onClick={handleSubmit} color="primary" disabled={loading}>
          Register
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default Volunteer;