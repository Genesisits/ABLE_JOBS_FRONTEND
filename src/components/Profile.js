import React, { useState, useEffect, useRef } from "react";
import "./profile.css";
import avatar from "../images/avatar.webp";
import Layout from "./sidenav/Layout";
import { CenterPopup } from "./notify/Notify";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  TextField,
  Grid,
  CircularProgress,
  FormControlLabel,
  Typography,
  Checkbox,
  MenuItem,
} from "@mui/material";
import axios from "axios";
import {
  USER_PROFILE,
  PROFILE_UPDATE,
  PROFILE_UPDATE_IMAGE,
} from "../endpoints";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import EditNoteIcon from "@mui/icons-material/EditNote";
import ContactPhoneIcon from "@mui/icons-material/ContactPhone";
import PublicIcon from "@mui/icons-material/Public";
import PlaceIcon from "@mui/icons-material/Place";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import WorkIcon from "@mui/icons-material/Work";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import AccessibleIcon from "@mui/icons-material/Accessible";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import LanguageIcon from "@mui/icons-material/Language";
import BlockIcon from "@mui/icons-material/Block";
import StarIcon from "@mui/icons-material/Star";
import DescriptionIcon from "@mui/icons-material/Description";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import EmailIcon from "@mui/icons-material/Email";
import BusinessIcon from "@mui/icons-material/Business";
import PersonIcon from "@mui/icons-material/Person";
import BadgeIcon from "@mui/icons-material/Badge";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import ScheduleIcon from "@mui/icons-material/Schedule";
import FavoriteIcon from "@mui/icons-material/Favorite";
import "./profile-redesign.css";
import {
  EMPLOYEE_FIELDS,
  EMPLOYER_FIELDS,
  TRAINER_FIELDS,
  VOLUNTEER_FIELDS,
  REQUIRED_FIELDS,
  fieldInputProps,
  sanitizers,
  validators,
  validateFields,
} from "./profileValidation";
const textFieldStyles = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    backgroundColor: "#fafbff",
    "& fieldset": { borderColor: "#d5d9e8" },
    "&:hover fieldset": { borderColor: "#7883c0" },
    "&.Mui-focused fieldset": { borderColor: "#5a67b5", borderWidth: "2px" },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: "#5a67b5" },
  // validation errors: red border, red label, red message below the field
  "& .MuiOutlinedInput-root.Mui-error fieldset, & .MuiOutlinedInput-root.Mui-error:hover fieldset":
    { borderColor: "#d32f2f" },
  "& .MuiInputLabel-root.Mui-error, & .MuiInputLabel-root.Mui-focused.Mui-error":
    { color: "#d32f2f" },
  "& .MuiFormHelperText-root.Mui-error": {
    color: "#d32f2f",
    marginLeft: "4px",
    fontSize: "12px",
  },
};
const sectionTitleSx = {
  fontWeight: 600,
  fontSize: "15px",
  color: "#3b4380",
  borderBottom: "1px solid #e3e6f2",
  pb: 0.5,
  mt: 1,
};

/* ---- Trainer / Volunteer: what the card shows and what the edit dialog asks ---- */
const yesNo = (v) => (v === true ? "Yes" : "No");
const years = (v) => (v === "" || v == null ? "" : `${v} year${Number(v) === 1 ? "" : "s"}`);
const TRAINER_VIEW = [
  ["Mobile Number", "mobile_number"],
  ["State", "state"],
  ["Address", "address"],
  ["Qualification", "qualification"],
  ["Experience", "experience", years],
  ["Skills", "skills"],
  ["Languages Known", "languages_known"],
  ["Availability of Work", "availability_of_work"],
  ["Willing to Relocate", "willing_to_relocate", yesNo],
];
const VOLUNTEER_VIEW = [
  ["Mobile Number", "mobile_number"],
  ["State", "state"],
  ["Address", "address"],
  ["Qualification", "qualification"],
  ["Hours Available", "no_of_hours", (v) => (v ? `${v} hour${Number(v) === 1 ? "" : "s"}` : "")],
  ["Purpose", "purpose"],
];
const AVAILABILITY = [
  ["hybrid", "Hybrid"],
  ["remote", "Remote"],
  ["location-based", "Location based"],
];
const PERSON_FORM = [
  { section: "Personal Details" },
  { name: "first_name", label: "First Name" },
  { name: "last_name", label: "Last Name" },
  { name: "mobile_number", label: "Mobile Number" },
  { name: "state", label: "State" },
  { name: "address", label: "Address", wide: true, multiline: true },
];
const TRAINER_FORM = [
  ...PERSON_FORM,
  { section: "Professional Details" },
  { name: "qualification", label: "Qualification" },
  { name: "experience", label: "Experience (years)" },
  { name: "skills", label: "Skills" },
  { name: "languages_known", label: "Languages Known" },
  { name: "availability_of_work", label: "Availability of Work", options: AVAILABILITY },
  { name: "willing_to_relocate", label: "Willing to Relocate", check: true },
];
const VOLUNTEER_FORM = [
  ...PERSON_FORM,
  { section: "Volunteering Details" },
  { name: "qualification", label: "Qualification" },
  { name: "no_of_hours", label: "Number of Hours" },
  { name: "purpose", label: "Purpose", wide: true, multiline: true },
];
const FORMS = {
  Trainer: { fields: TRAINER_FIELDS, form: TRAINER_FORM, view: TRAINER_VIEW, extra: ["willing_to_relocate"] },
  Volunteer: { fields: VOLUNTEER_FIELDS, form: VOLUNTEER_FORM, view: VOLUNTEER_VIEW, extra: [] },
};

/* Rows shown on the profile card: { label, value, icon, link?, text? } */
const ICON = {
  mobile: <ContactPhoneIcon />, country: <PublicIcon />, state: <PlaceIcon />, address: <LocationOnIcon />,
  skills: <WorkIcon />, avail: <EventAvailableIcon />, disability: <AccessibleIcon />, exp: <EmojiEventsIcon />,
  lang: <LanguageIcon />, relocate: <BlockIcon />, qual: <StarIcon />, resume: <DescriptionIcon />,
};
function buildRows(type, u) {
  const R = (label, icon, value, extra = {}) => ({ label, icon, value, ...extra });
  if (type === "Employee")
    return [
      R("Mobile Number", ICON.mobile, u.mobile_number), R("Country", ICON.country, u.country),
      R("State", ICON.state, u.state), R("Address", ICON.address, u.address), R("Skills", ICON.skills, u.skills),
      R("Availability", ICON.avail, u.availability_of_work), R("Disability", ICON.disability, u.disability),
      R("Job Experiences", ICON.exp, u.job_experiences), R("Languages Known", ICON.lang, u.languages_known),
      R("Willing to Relocate", ICON.relocate, u.willing_to_relocate === true ? "Yes" : "No"),
    ];
  if (type === "Employer")
    return [
      R("Email", <EmailIcon />, u.email), R("Contact", ICON.mobile, u.company_contact),
      R("Industry", <BusinessIcon />, u.industry), R("Location", ICON.address, u.location),
      R("Website", <PublicIcon />, u.company_website, { link: u.company_website }),
      R("HR First Name", <PersonIcon />, u.head_first_name), R("HR Last Name", <PersonIcon />, u.head_last_name),
      R("HR Designation", <BadgeIcon />, u.head_designation), R("HR Contact", ICON.mobile, u.head_contact),
      R("LinkedIn", <LinkedInIcon />, u.linkedinlink, { link: u.linkedinlink }),
    ];
  if (type === "Trainer")
    return [
      R("Mobile Number", ICON.mobile, u.mobile_number), R("State", ICON.state, u.state),
      R("Address", ICON.address, u.address), R("Qualification", ICON.qual, u.qualification),
      R("Experience", ICON.exp, years(u.experience)),
      R("Skills", ICON.skills, u.skills), R("Languages Known", ICON.lang, u.languages_known),
      R("Availability", ICON.avail, u.availability_of_work), R("Willing to Relocate", ICON.relocate, yesNo(u.willing_to_relocate)),
      ...(u.resume ? [R("Resume", ICON.resume, "View resume", { link: u.resume })] : []),
    ];
  if (type === "Volunteer")
    return [
      R("Mobile Number", ICON.mobile, u.mobile_number), R("State", ICON.state, u.state),
      R("Address", ICON.address, u.address), R("Qualification", ICON.qual, u.qualification),
      R("Hours Available", <ScheduleIcon />, u.no_of_hours ? `${u.no_of_hours} hour${Number(u.no_of_hours) === 1 ? "" : "s"}` : ""),
      R("Purpose", <FavoriteIcon />, u.purpose),
      ...(u.resume ? [R("Resume", ICON.resume, "View resume", { link: u.resume })] : []),
    ];
  return [];
}

const Profile = () => {
  const [userType, setUserType] = useState("");
  const [user, setUser] = useState({
    first_name: "",
    last_name: "",
    mobile_number: "",
    skills: "",
    address: "",
    profile_image: "",
    willing_to_relocate: false,
  });
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [imgVersion, setImgVersion] = useState(Date.now());
  const [imageFile, setImageFile] = useState(null); // For handling image upload
  const accessToken = localStorage.getItem("access_token");
  const hasFetched = useRef(false);
  const [confirmOpen, setConfirmOpen] = useState(false); // photo preview popup
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false); // image upload only (keeps the page mounted)
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState(""); // photo errors are shown inline, not in a pop-up
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "",
    title: undefined,
  });
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        if (!hasFetched.current) {
          const response = await axios.get(USER_PROFILE, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          });
          setUserType(response.data.user_type);
          setUser(response.data.user_profile);
          hasFetched.current = true;
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [accessToken]);

  const handleDialogOpen = () => {
    setErrors({});
    setOpenDialog(true);
  };

  const handleDialogClose = () => {
    setErrors({});
    setOpenDialog(false);
  };

  // Block invalid characters while typing and clear that field's error.
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const sanitize = sanitizers[name];
    const next = sanitize && typeof value === "string" ? sanitize(value) : value;
    setUser((prevUser) => ({ ...prevUser, [name]: next }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  };

  // Validate a single field when the user leaves it.
  const handleBlur = (e) => {
    const { name } = e.target;
    const message = validators[name]?.(user[name]);
    setErrors((prev) => ({ ...prev, [name]: message }));
  };

  const handleSaveChanges = async () => {
    // Validate before anything else so the dialog stays open on errors.
    const person = FORMS[userType];
    const fields = person ? person.fields : userType === "Employee" ? EMPLOYEE_FIELDS : EMPLOYER_FIELDS;
    const newErrors = validateFields(fields, user);
    setErrors(newErrors);
    const firstInvalid = fields.find((f) => newErrors[f]);
    if (firstInvalid) {
      setTimeout(
        () => document.querySelector(`[name="${firstInvalid}"]`)?.focus(),
        0
      );
      return;
    }

    setLoading(true);
    let keepOpen = false;
    try {
      const formData = new FormData();

      const restrictedFields = [
        "company_logo",
        "gst_file",
        "pan",
        "registration_certificate",
        "profile_image", // URL string, uploaded separately
      ];

      // Trainer / Volunteer: send only the fields on the form (the page also holds
      // file links and ids that must not be posted back).
      const allowed = person ? [...person.fields, ...person.extra] : null;
      Object.entries(user).forEach(([key, value]) => {
        if (allowed && !allowed.includes(key)) return;
        if (!restrictedFields.includes(key)) {
          formData.append(key, typeof value === "string" ? value.trim() : value); // Attach only non-restricted fields
        }
      });

      const response = await axios.patch(PROFILE_UPDATE, formData, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "multipart/form-data", // Required for FormData
        },
      });

      if (response.status === 200) {
        setUser((prev) => ({ ...prev, ...(response.data.user_profile || {}), profile_image: prev.profile_image }));
        setSnackbar({
          open: true,
          message: "Profile updated successfully",
          severity: "success",
        });
        setTimeout(() => {
          window.location.reload();
        }, 500);
      }
    } catch (error) {
      // Every server error is shown on a field and the dialog stays open (no pop-up).
      const data = error.response && error.response.data;
      const fieldErrs = {};
      const flat = (v) =>
        Array.isArray(v) ? v.map(flat).join(" ") : v && typeof v === "object" ? Object.values(v).map(flat).join(" ") : String(v);
      const add = (k, msg) => {
        if (!msg) return;
        fieldErrs[k] = fieldErrs[k] ? `${fieldErrs[k]} ${msg}` : msg;
      };
      if (data && typeof data === "object" && !Array.isArray(data)) {
        Object.entries(data).forEach(([k, v]) => add(fields.includes(k) ? k : fields[0], flat(v)));
      } else if (typeof data === "string" && data.length < 300 && !/<html/i.test(data)) {
        add(fields[0], data);
      }
      if (!Object.keys(fieldErrs).length) {
        add(
          fields[0],
          !error.response
            ? "Cannot reach the server. Please check your internet connection and try again."
            : error.response.status >= 500
            ? "The server ran into a problem. Please try again in a moment."
            : "Failed to update profile. Please review the details and try again."
        );
      }
      keepOpen = true;
      setErrors(fieldErrs);
      setTimeout(() => document.querySelector(`[name="${Object.keys(fieldErrs)[0]}"]`)?.focus(), 0);
    } finally {
      if (!keepOpen) handleDialogClose();
      setLoading(false);
    }
  };

  const MAX_IMAGE_MB = 5;
  const validImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

  const clearPreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setImageFile(null);
  };

  // Free the preview URL if the page is left while a preview is open.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Step 1: user picks a file -> validate it -> open the preview popup.
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // lets the same file be chosen again later
    if (!file) return;

    if (!validImageTypes.includes(file.type)) {
      setImageError("Please upload a valid image file (JPEG, PNG, WEBP, or GIF).");
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setImageError(`Please choose an image smaller than ${MAX_IMAGE_MB} MB.`);
      return;
    }

    setImageError("");
    clearPreview();
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setConfirmOpen(true);
  };

  const handleImageCancel = () => {
    if (uploading) return;
    setImageError("");
    setConfirmOpen(false);
    clearPreview();
  };

  // Step 2: user confirms in the popup -> upload -> success / error popup.
  const handleImageUpload = async () => {
    if (!imageFile) {
      setImageError("Please select an image to upload.");
      return;
    }

    const formData = new FormData();
    formData.append("image", imageFile);

    setUploading(true);
    setImageError("");
    try {
      const response = await axios.post(PROFILE_UPDATE_IMAGE, formData, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (response.status === 200) {
        const { profile_image_url } = response.data;
        setUser((prevUser) => ({
          ...prevUser,
          profile_image: profile_image_url,
        }));
        setImgVersion(Date.now());
        setConfirmOpen(false);
        clearPreview();
        setSnackbar({
          open: true,
          title: "Profile photo updated",
          message: "Your new profile photo has been saved successfully.",
          severity: "success",
        });
      } else {
        setImageError("Unexpected response from the server. Please try again.");
      }
    } catch (error) {
      setImageError(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.response?.data?.image?.[0] ||
          "Failed to upload image. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ open: false, message: "", severity: "", title: undefined });
  };
  if (loading) {
    return (
      <Layout>
        <div className="profile-container">
          <CircularProgress />
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <div className="profile-container">No profile data available.</div>
      </Layout>
    );
  }

  return (
    <Layout heroDark hero={["My", "Profile", "Your profile details are displayed below."]}>
      <div className="profile-container">
        <div className="profile-card pf-card">
          <div className="profile-image-container">
            <img
              className="profile-image"
              src={
                user.profile_image
                  ? `${user.profile_image}${user.profile_image.includes("?") ? "&" : "?"}t=${imgVersion}`
                  : avatar
              }
              alt="Profile"
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = avatar; }}
            />
            <label htmlFor="image-upload-input" className="camera-icon">
              <CameraAltIcon />
            </label>
          </div>
          {imageError && !confirmOpen && (
            <p role="alert" style={{ color: "#d32f2f", fontSize: "0.8rem", margin: "6px 0 0", textAlign: "center" }}>
              {imageError}
            </p>
          )}
          <div className="image-upload">
            <input
              accept="image/*"
              type="file"
              id="image-upload-input"
              style={{ display: "none" }}
              onChange={handleImageChange}
            />
          </div>
          <CenterPopup
            open={snackbar.open}
            severity={snackbar.severity || "info"}
            title={snackbar.title}
            message={snackbar.message}
            onClose={handleCloseSnackbar}
          />
          <h2 className="profile-name">
            {userType === "Employer" ? user.company_name : `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim()}
          </h2>
          <span className="profile-name-line" />
          {(() => {
            const rows = buildRows(userType, user);
            const half = Math.ceil(rows.length / 2);
            const cell = (r) => {
              const empty = r.value === "" || r.value == null;
              return (
                <div className="pf-row" key={r.label}>
                  <span className="pf-ico">{r.icon}</span>
                  <span className="pf-label">{r.label}:</span>
                  <span className="pf-value">
                    {empty ? "—" : r.link ? (
                      <a href={r.link} target="_blank" rel="noopener noreferrer">{r.value} <OpenInNewIcon fontSize="inherit" /></a>
                    ) : r.value}
                  </span>
                </div>
              );
            };
            return (
              <div className="pf-grid">
                <div className="pf-col">{rows.slice(0, half).map(cell)}</div>
                <div className="pf-col">{rows.slice(half).map(cell)}</div>
              </div>
            );
          })()}

          <button className="edit-button" onClick={handleDialogOpen}>
            <EditNoteIcon /> Edit Profile
          </button>
        </div>
      </div>

      {/* ---------- profile photo preview / confirm popup ---------- */}
      <Dialog
        open={confirmOpen}
        onClose={handleImageCancel}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "16px" } }}
      >
        <DialogTitle
          sx={{ fontWeight: 600, color: "#3b4380", borderBottom: "1px solid #e3e6f2" }}
        >
          Update Profile Photo
        </DialogTitle>
        <DialogContent sx={{ textAlign: "center", pt: "24px !important" }}>
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Selected profile preview"
              style={{
                width: 160,
                height: 160,
                borderRadius: "50%",
                objectFit: "cover",
                border: "4px solid #e3e6f2",
              }}
            />
          )}
          <Typography sx={{ mt: 2, fontWeight: 600, wordBreak: "break-word" }}>
            {imageFile?.name}
          </Typography>
          <Typography variant="body2" sx={{ color: "#666", mt: 0.5 }}>
            Do you want to use this photo as your profile picture?
          </Typography>
          {imageError && (
            <Typography role="alert" variant="body2" sx={{ color: "#d32f2f", mt: 1 }}>
              {imageError}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: "1px solid #e3e6f2" }}>
          <Button
            onClick={handleImageCancel}
            disabled={uploading}
            sx={{ color: "#555", textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleImageUpload}
            disabled={uploading}
            variant="contained"
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              background: "linear-gradient(45deg,#7883c0,#5a67b5)",
              px: 3,
              minWidth: 140,
            }}
          >
            {uploading ? (
              <CircularProgress size={20} sx={{ color: "#fff" }} />
            ) : (
              "Update Photo"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openDialog}
        onClose={handleDialogClose}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: "16px" } }}
      >
        <DialogTitle sx={{ fontWeight: 600, color: "#3b4380", borderBottom: "1px solid #e3e6f2" }}>
          Update Profile
        </DialogTitle>
        {FORMS[userType] && (
          <DialogContent sx={{ pt: "20px !important" }}>
            <Grid container spacing={2.5}>
              {FORMS[userType].form.map((f, i) => {
                if (f.section) {
                  return (
                    <Grid item xs={12} key={`s${i}`}>
                      <Typography sx={sectionTitleSx}>{f.section}</Typography>
                    </Grid>
                  );
                }
                if (f.check) {
                  return (
                    <Grid item xs={12} sm={6} key={f.name}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={user[f.name] === true}
                            onChange={(e) => handleInputChange({ target: { name: f.name, value: e.target.checked } })}
                            color="primary"
                          />
                        }
                        label={<Typography sx={{ color: "black" }}>{f.label}</Typography>}
                      />
                    </Grid>
                  );
                }
                return (
                  <Grid item xs={12} sm={f.wide ? 12 : 6} key={f.name}>
                    <TextField
                      label={f.label}
                      fullWidth
                      select={Boolean(f.options)}
                      multiline={Boolean(f.multiline)}
                      minRows={f.multiline ? 2 : undefined}
                      value={user[f.name] ?? ""}
                      name={f.name}
                      onChange={handleInputChange}
                      required={REQUIRED_FIELDS.has(f.name)}
                      onBlur={f.options ? undefined : handleBlur}
                      error={Boolean(errors[f.name])}
                      helperText={errors[f.name]}
                      inputProps={fieldInputProps[f.name]}
                      sx={textFieldStyles}
                    >
                      {f.options &&
                        f.options.map(([value, label]) => (
                          <MenuItem key={value} value={value}>{label}</MenuItem>
                        ))}
                    </TextField>
                  </Grid>
                );
              })}
            </Grid>
          </DialogContent>
        )}
        {userType === "Employee" && (
          <DialogContent sx={{ pt: "20px !important" }}>
            <Grid container spacing={2.5}>
              <Grid item xs={12}><Typography sx={sectionTitleSx}>Personal Details</Typography></Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="First Name"
                  fullWidth
                  value={user.first_name ?? ""}
                  name="first_name"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("first_name")}
                  onBlur={handleBlur}
                  error={Boolean(errors.first_name)}
                  helperText={errors.first_name}
                  inputProps={fieldInputProps.first_name}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Last Name"
                  fullWidth
                  value={user.last_name ?? ""}
                  name="last_name"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("last_name")}
                  onBlur={handleBlur}
                  error={Boolean(errors.last_name)}
                  helperText={errors.last_name}
                  inputProps={fieldInputProps.last_name}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Mobile Number"
                  fullWidth
                  value={user.mobile_number ?? ""}
                  name="mobile_number"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("mobile_number")}
                  onBlur={handleBlur}
                  error={Boolean(errors.mobile_number)}
                  helperText={errors.mobile_number}
                  inputProps={fieldInputProps.mobile_number}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12}><Typography sx={sectionTitleSx}>Work & Other Details</Typography></Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Skills"
                  fullWidth
                  value={user.skills ?? ""}
                  name="skills"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("skills")}
                  onBlur={handleBlur}
                  error={Boolean(errors.skills)}
                  helperText={errors.skills}
                  inputProps={fieldInputProps.skills}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Address"
                  fullWidth
                  value={user.address ?? ""}
                  name="address"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("address")}
                  onBlur={handleBlur}
                  error={Boolean(errors.address)}
                  helperText={errors.address}
                  inputProps={fieldInputProps.address}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Country"
                  fullWidth
                  value={user.country ?? ""}
                  name="country"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("country")}
                  onBlur={handleBlur}
                  error={Boolean(errors.country)}
                  helperText={errors.country}
                  inputProps={fieldInputProps.country}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="State"
                  fullWidth
                  value={user.state ?? ""}
                  name="state"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("state")}
                  onBlur={handleBlur}
                  error={Boolean(errors.state)}
                  helperText={errors.state}
                  inputProps={fieldInputProps.state}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Availability of Work"
                  fullWidth
                  value={user.availability_of_work ?? ""}
                  name="availability_of_work"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("availability_of_work")}
                  onBlur={handleBlur}
                  error={Boolean(errors.availability_of_work)}
                  helperText={errors.availability_of_work}
                  inputProps={fieldInputProps.availability_of_work}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Disability"
                  fullWidth
                  value={user.disability ?? ""}
                  name="disability"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("disability")}
                  onBlur={handleBlur}
                  error={Boolean(errors.disability)}
                  helperText={errors.disability}
                  inputProps={fieldInputProps.disability}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Job Experiences"
                  fullWidth
                  value={user.job_experiences ?? ""}
                  name="job_experiences"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("job_experiences")}
                  onBlur={handleBlur}
                  error={Boolean(errors.job_experiences)}
                  helperText={errors.job_experiences}
                  inputProps={fieldInputProps.job_experiences}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Languages Known"
                  fullWidth
                  value={user.languages_known ?? ""}
                  name="languages_known"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("languages_known")}
                  onBlur={handleBlur}
                  error={Boolean(errors.languages_known)}
                  helperText={errors.languages_known}
                  inputProps={fieldInputProps.languages_known}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={user.willing_to_relocate === true}
                      onChange={(e) => {
                        handleInputChange({
                          target: {
                            name: "willing_to_relocate",
                            value: e.target.checked, // Update with true/false
                          },
                        });
                      }}
                      color="primary"
                    />
                  }
                  label={
                    <Typography sx={{ color: "black" }}>
                      Willing to Relocate
                    </Typography>
                  }
                />
              </Grid>
            </Grid>
          </DialogContent>
        )}

        {userType === "Employer" && (
          <DialogContent sx={{ pt: "20px !important" }}>
            <Grid container spacing={2.5}>
              <Grid item xs={12}><Typography sx={sectionTitleSx}>Company Details</Typography></Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Company Name"
                  fullWidth
                  value={user.company_name ?? ""}
                  name="company_name"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("company_name")}
                  onBlur={handleBlur}
                  error={Boolean(errors.company_name)}
                  helperText={errors.company_name}
                  inputProps={fieldInputProps.company_name}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Location"
                  fullWidth
                  value={user.location ?? ""}
                  name="location"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("location")}
                  onBlur={handleBlur}
                  error={Boolean(errors.location)}
                  helperText={errors.location}
                  inputProps={fieldInputProps.location}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Email"
                  fullWidth
                  value={user.email ?? ""}
                  name="email"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("email")}
                  onBlur={handleBlur}
                  error={Boolean(errors.email)}
                  helperText={errors.email}
                  inputProps={fieldInputProps.email}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Contact"
                  fullWidth
                  value={user.company_contact ?? ""}
                  name="company_contact"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("company_contact")}
                  onBlur={handleBlur}
                  error={Boolean(errors.company_contact)}
                  helperText={errors.company_contact}
                  inputProps={fieldInputProps.company_contact}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Industry"
                  fullWidth
                  value={user.industry ?? ""}
                  name="industry"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("industry")}
                  onBlur={handleBlur}
                  error={Boolean(errors.industry)}
                  helperText={errors.industry}
                  inputProps={fieldInputProps.industry}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Website"
                  fullWidth
                  value={user.company_website ?? ""}
                  name="company_website"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("company_website")}
                  onBlur={handleBlur}
                  error={Boolean(errors.company_website)}
                  helperText={errors.company_website}
                  inputProps={fieldInputProps.company_website}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12}><Typography sx={sectionTitleSx}>Hr of Company</Typography></Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Hr First Name"
                  fullWidth
                  value={user.head_first_name ?? ""}
                  name="head_first_name"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("head_first_name")}
                  onBlur={handleBlur}
                  error={Boolean(errors.head_first_name)}
                  helperText={errors.head_first_name}
                  inputProps={fieldInputProps.head_first_name}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Hr Last Name"
                  fullWidth
                  value={user.head_last_name ?? ""}
                  name="head_last_name"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("head_last_name")}
                  onBlur={handleBlur}
                  error={Boolean(errors.head_last_name)}
                  helperText={errors.head_last_name}
                  inputProps={fieldInputProps.head_last_name}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Hr Email"
                  fullWidth
                  value={user.head_email ?? ""}
                  name="head_email"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("head_email")}
                  onBlur={handleBlur}
                  error={Boolean(errors.head_email)}
                  helperText={errors.head_email}
                  inputProps={fieldInputProps.head_email}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Hr Contact"
                  fullWidth
                  value={user.head_contact ?? ""}
                  name="head_contact"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("head_contact")}
                  onBlur={handleBlur}
                  error={Boolean(errors.head_contact)}
                  helperText={errors.head_contact}
                  inputProps={fieldInputProps.head_contact}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Hr Designation"
                  fullWidth
                  value={user.head_designation ?? ""}
                  name="head_designation"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("head_designation")}
                  onBlur={handleBlur}
                  error={Boolean(errors.head_designation)}
                  helperText={errors.head_designation}
                  inputProps={fieldInputProps.head_designation}
                  sx={textFieldStyles}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Linkedin Link"
                  fullWidth
                  value={user.linkedinlink ?? ""}
                  name="linkedinlink"
                  onChange={handleInputChange}
                  required={REQUIRED_FIELDS.has("linkedinlink")}
                  onBlur={handleBlur}
                  error={Boolean(errors.linkedinlink)}
                  helperText={errors.linkedinlink}
                  inputProps={fieldInputProps.linkedinlink}
                  sx={textFieldStyles}
                />
              </Grid>
            </Grid>
          </DialogContent>
        )}

        <DialogActions sx={{ p: 2, borderTop: "1px solid #e3e6f2" }}>
          <Button onClick={handleDialogClose} sx={{ color: "#555", textTransform: "none" }}>Cancel</Button>
          <Button onClick={handleSaveChanges} variant="contained" sx={{ textTransform: "none", borderRadius: "8px", background: "linear-gradient(45deg,#7883c0,#5a67b5)", px: 3 }}>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};

export default Profile;