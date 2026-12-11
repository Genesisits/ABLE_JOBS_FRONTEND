import React, { useState } from 'react';
import './employerregister.css';
import { useNavigate } from 'react-router-dom';
import { Button, Dialog, DialogActions, DialogContent, MenuItem, Grid, CircularProgress } from '@mui/material';
import axios from 'axios';
import { CenterPopup } from "../components/notify/Notify";
import { EMPLOYER_REGISTER } from '../endpoints';
import { RegDialogTitle, RegField, RegSelect, RegPassword, RegFile, I, useIsMobile } from './FormParts';
import { V, clean, useFieldErrors, parseServerError, focusFirstError } from "./validation";

const industries = [
  "IT and ITE Services",
  "Banking, Financial Service, and Insurance",
  "Retail and E-Commerce",
  "FinTech",
  "Tele Communications",
  "Healthcare and pharmaceuticals",
  "Education and Training",
  "Other",
];

const LOGO_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/jpg'];
const DOC_TYPES = ".pdf,.jpg,.jpeg,.png";

/* backend field name -> form field key, so server messages land under the right field */
const SERVER_FIELDS = {
  company_name: "companyName",
  email: "company_email",
  company_contact: "company_contact",
  company_website: "company_website",
  industry: "Industry",
  location: "Location",
  company_size: "company_size",
  password: "password",
  linkedinlink: "linkedinlink",
  head_first_name: "head_first_name",
  head_last_name: "head_last_name",
  head_email: "represent_mail",
  head_contact: "represent_number",
  pan: "Pan",
  gst_file: "Gst",
  company_logo: "company_logo",
  registration_certificate: "registration",
};

function Employerregister({ open, onClose }) {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [companyName, setCompanyName] = useState("");
  const [company_contact, setMobileNumber] = useState("");
  const [company_email, setEmail] = useState("");
  const [company_website, setCompanywebsite] = useState("");
  const [Industry, setIndustry] = useState("");
  const [otherIndustry, setOtherIndustry] = useState("");
  const [Location, setLocation] = useState("");
  const [Gst, setGst] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmpassword, setCpassword] = useState("");
  const [company_size, setCompanysize] = useState("");
  const [company_logo, setCompanylogo] = useState(null);
  const [linkedinlink, setLinkedinlink] = useState("");
  const [head_first_name, setHeadfirstname] = useState("");
  const [head_last_name, setHeadlastname] = useState("");
  const [represent_mail, setRepresentMail] = useState("");
  const [represent_number, setRepresentNumber] = useState("");
  const [Pan, setPan] = useState(null);
  const [registration, setRegistration] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const getErrors = () => ({
    companyName: V.req(companyName, "Company name"),
    company_email: V.email(company_email, "Company email"),
    company_contact: V.mobile(company_contact, "Company contact"),
    company_website: V.url(company_website, "Company website", false),
    Industry: V.req(Industry, "Industry"),
    otherIndustry: Industry === "Other" ? V.req(otherIndustry, "Industry name") : undefined,
    Location: V.name(Location, "Location"),
    company_size: V.req(company_size, "Company size"),
    password: V.password(password),
    confirmpassword: !confirmpassword
      ? "Please confirm your password."
      : password !== confirmpassword
      ? "Passwords do not match."
      : undefined,
    linkedinlink: V.url(linkedinlink, "LinkedIn link", false),
    head_first_name: V.name(head_first_name, "HR first name"),
    head_last_name: V.name(head_last_name, "HR last name"),
    represent_mail: V.email(represent_mail, "HR email"),
    represent_number: V.mobile(represent_number, "HR mobile number"),
    Pan: V.file(Pan, "PAN card"),
    company_logo: V.file(company_logo, "company logo"),
    registration: V.file(registration, "registration certificate"),
  });
  const { errors, setErrors, clr, chg, blur, submit } = useFieldErrors(getErrors);

  const handleCompanylogo = (file) => {
    if (file && !LOGO_TYPES.includes(file.type)) {
      setCompanylogo(null);
      setErrors((p) => ({ ...p, company_logo: "Please upload a valid image file (JPG, PNG or GIF)." }));
      return;
    }
    setCompanylogo(file);
    clr("company_logo");
  };

  const handleSubmit = (event) => {
    if (event && event.preventDefault) event.preventDefault();
    if (loading) return;
    if (!submit()) return;

    setLoading(true);
    const payload = {
      company_name: companyName.trim(),
      email: company_email.trim(),
      company_contact,
      company_size,
      industry: Industry === "Other" ? otherIndustry.trim() : Industry,
      location: Location.trim(),
      gst_file: Gst,
      password,
      company_website: company_website.trim(),
      company_logo,
      linkedinlink: linkedinlink.trim(),
      head_first_name: head_first_name.trim(),
      head_last_name: head_last_name.trim(),
      head_email: represent_mail.trim(),
      head_contact: represent_number,
      pan: Pan,
      registration_certificate: registration,
    };
    const formData = new FormData();
    Object.entries(payload).forEach(([k, v]) => {
      if (v !== null && v !== undefined) formData.append(k, v);
    });

    axios
      .post(`${EMPLOYER_REGISTER}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(() => {
        setPopupMessage(`Your employer account has been created. Please check "${company_email.trim()}" for the next steps.`);
        setShowPopup(true);
        setTimeout(() => {
          setShowPopup(false);
          navigate('/login');
        }, 4000);
      })
      .catch((error) => {
        // Errors stay on the form: under the field the server complained about,
        // or in the banner at the top when it is not about one field.
        const { fields } = parseServerError(error, SERVER_FIELDS, "company_email");
        // when "other" is chosen, the industry error belongs under the typed field
        if (fields.Industry && Industry === "Other") {
          fields.otherIndustry = fields.Industry;
          delete fields.Industry;
        }
        if (Object.keys(fields).length) {
          setErrors((p) => ({ ...p, ...fields }));
          focusFirstError();
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <Dialog open={!!open} onClose={onClose} maxWidth="md" fullWidth fullScreen={isMobile}>
      <RegDialogTitle onClose={onClose}>Employer Registration</RegDialogTitle>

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
          {/* Company */}
          <Grid item xs={12} sm={6} md={4}>
            <RegField label="Company Name" icon={I.company} hint="Registered company name"
              value={companyName} onChange={chg(setCompanyName, "companyName")} onBlur={() => blur("companyName")}
              error={errors.companyName} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegField label="Company Email" type="email" icon={I.email} hint="Official company email"
              value={company_email} onChange={chg(setEmail, "company_email")} onBlur={() => blur("company_email")}
              error={errors.company_email} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegField label="Company Contact" icon={I.phone} hint="10-digit company phone number"
              inputProps={{ inputMode: "numeric", maxLength: 10 }}
              value={company_contact} onChange={chg(setMobileNumber, "company_contact", clean.digits)} onBlur={() => blur("company_contact")}
              error={errors.company_contact} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegField label="Company Website (Optional)" icon={I.web} hint="e.g. www.yourcompany.com"
              value={company_website} onChange={chg(setCompanywebsite, "company_website")} onBlur={() => blur("company_website")}
              error={errors.company_website} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegSelect label="Industry" icon={I.work} hint="Industry your company works in"
              value={Industry}
              onChange={(e) => { setIndustry(e.target.value); clr("Industry"); if (e.target.value !== "Other") { setOtherIndustry(""); clr("otherIndustry"); } }}
              error={errors.Industry}>
              {industries.map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </RegSelect>
          </Grid>
          {Industry === "Other" && (
            <Grid item xs={12} sm={6} md={4}>
              <RegField label="Other Industry" icon={I.work} hint="Type your industry"
                value={otherIndustry} onChange={chg(setOtherIndustry, "otherIndustry")} onBlur={() => blur("otherIndustry")}
                error={errors.otherIndustry} />
            </Grid>
          )}
          <Grid item xs={12} sm={6} md={4}>
            <RegField label="Location" icon={I.place} hint="City where the company is based"
              value={Location} onChange={chg(setLocation, "Location", clean.name)} onBlur={() => blur("Location")}
              error={errors.Location} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegSelect label="Company Size" icon={I.company} hint="Number of employees"
              value={company_size} onChange={chg(setCompanysize, "company_size")}
              error={errors.company_size}>
              <MenuItem value="1-10">1-10</MenuItem>
              <MenuItem value="11-50">11-50</MenuItem>
              <MenuItem value="51-200">51-200</MenuItem>
              <MenuItem value="200+">200+</MenuItem>
            </RegSelect>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegField label="LinkedIn Link (Optional)" icon={I.web} hint="Company LinkedIn page URL"
              value={linkedinlink} onChange={chg(setLinkedinlink, "linkedinlink")} onBlur={() => blur("linkedinlink")}
              error={errors.linkedinlink} />
          </Grid>

          {/* Account */}
          <Grid item xs={12} sm={6} md={4}>
            <RegPassword label="Password" hint="At least 6 characters"
              value={password} onChange={chg(setPassword, "password")} onBlur={() => blur("password")}
              error={errors.password} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegPassword label="Confirm Password" hint="Re-enter the same password"
              value={confirmpassword} onChange={chg(setCpassword, "confirmpassword")} onBlur={() => blur("confirmpassword")}
              error={errors.confirmpassword} />
          </Grid>

          {/* HR contact */}
          <Grid item xs={12} sm={6} md={4}>
            <RegField label="HR First Name" icon={I.person} hint="HR representative's first name"
              value={head_first_name} onChange={chg(setHeadfirstname, "head_first_name", clean.name)} onBlur={() => blur("head_first_name")}
              error={errors.head_first_name} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegField label="HR Last Name" icon={I.person} hint="HR representative's last name"
              value={head_last_name} onChange={chg(setHeadlastname, "head_last_name", clean.name)} onBlur={() => blur("head_last_name")}
              error={errors.head_last_name} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegField label="HR Mail" type="email" icon={I.email} hint="HR representative's email"
              value={represent_mail} onChange={chg(setRepresentMail, "represent_mail")} onBlur={() => blur("represent_mail")}
              error={errors.represent_mail} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegField label="HR Number" icon={I.phone} hint="HR representative's 10-digit mobile"
              inputProps={{ inputMode: "numeric", maxLength: 10 }}
              value={represent_number} onChange={chg(setRepresentNumber, "represent_number", clean.digits)} onBlur={() => blur("represent_number")}
              error={errors.represent_number} />
          </Grid>

          {/* Documents */}
          <Grid item xs={12} sm={6} md={4}>
            <RegFile label="Company Logo" required hint="JPG, PNG or GIF" accept="image/jpeg,image/png,image/gif"
              value={company_logo} onChange={handleCompanylogo} error={errors.company_logo} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegFile label="GST Certificate (Optional)" hint="PDF, JPG or PNG" accept={DOC_TYPES}
              value={Gst} onChange={(f) => { setGst(f); clr("Gst"); }} error={errors.Gst} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegFile label="PAN Card" required hint="PDF, JPG or PNG" accept={DOC_TYPES}
              value={Pan} onChange={(f) => { setPan(f); clr("Pan"); }} error={errors.Pan} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <RegFile label="Registration Certificate" required hint="PDF, JPG or PNG" accept={DOC_TYPES}
              value={registration} onChange={(f) => { setRegistration(f); clr("registration"); }} error={errors.registration} />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions className="reg-actions">
        <Button onClick={onClose} color="secondary">Cancel</Button>
        <Button onClick={handleSubmit} color="primary" disabled={loading}>Register</Button>
      </DialogActions>
    </Dialog>
  );
}
export default Employerregister;