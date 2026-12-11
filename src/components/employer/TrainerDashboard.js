import * as React from "react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Paper from "@mui/material/Paper";
import { CircularProgress } from "@mui/material";
import Layout from "../sidenav/Layout";
import { USER_PROFILE } from "../../endpoints";
import WorkSection from "../work/WorkSection";
import PersonIcon from "@mui/icons-material/Person";
import CodeIcon from "@mui/icons-material/Code";
import BadgeIcon from "@mui/icons-material/Badge";
import SchoolIcon from "@mui/icons-material/School";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import StarIcon from "@mui/icons-material/Star";
import PublicIcon from "@mui/icons-material/Public";
import TranslateIcon from "@mui/icons-material/Translate";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import "./reports.css";
import "./trainer-dashboard.css";

const LEFT = [
  { id: "training_subject", label: "Training Subject", icon: <SchoolIcon /> },
  { id: "qualification", label: "Qualification", icon: <EmojiEventsIcon /> },
  { id: "experience", label: "Experience", icon: <StarIcon /> },
];
const RIGHT = [
  { id: "skills", label: "Skills", icon: <PublicIcon /> },
  { id: "languages_known", label: "Languages Known", icon: <TranslateIcon /> },
  { id: "availability_of_work", label: "Availability", icon: <EventAvailableIcon /> },
  { id: "mobile_number", label: "Mobile", icon: <PhoneIcon /> },
  { id: "address", label: "Address", icon: <LocationOnIcon /> },
];

/*
  ONE PLACE TO ADJUST: how we decide that the signed-in user is a trainer.
  1) If your profile API returns a role field (role / user_type / user_role / type),
     it must contain the word "trainer".
  2) Otherwise, a profile that has the trainer-only field `training_subject` counts as a trainer.
  Change this function if your backend identifies trainers differently.
*/
const isTrainerProfile = (p) => {
  if (!p || typeof p !== "object") return false;
  const role = String(p.role || p.user_type || p.user_role || p.type || "").toLowerCase();
  if (role) return role.includes("trainer");
  return "training_subject" in p;
};

export default function TrainerDashboard() {
  const [loading, setLoading] = useState(true); // true first, so "no access" never flashes
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      setLoading(false);
      return;
    }
    axios
      .get(USER_PROFILE, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setProfile(res.data.user_profile || res.data))
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  }, []);

  const signedIn = !!localStorage.getItem("access_token");
  const allowed = isTrainerProfile(profile);

  // 1) still checking
  if (loading) {
    return (
      <Layout>
        <div className="full-page-spinner">
          <CircularProgress color="primary" size={50} />
        </div>
      </Layout>
    );
  }

  // 2) not a trainer (or not signed in / profile failed to load)
  if (!allowed) {
    return (
      <Layout hideLogout>
        <div className="reports-page">
          <Paper sx={{ p: 4, textAlign: "center", maxWidth: 520, mx: "auto", mt: 6 }}>
            <h2 style={{ marginTop: 0 }}>Access restricted</h2>
            <p style={{ color: "#5a6070" }}>
              {signedIn
                ? "This page can only be accessed by trainers."
                : "Please sign in with a trainer account to view this page."}
            </p>
            {!signedIn && <Link to="/login" className="ajh-btn ajh-signin">Go to sign in</Link>}
          </Paper>
        </div>
      </Layout>
    );
  }

  // 3) trainer: show the dashboard
  const fullName = `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim();
  const row = (f) => (
    <div className="td-row" key={f.id}>
      {f.icon}
      <strong>{f.label}:</strong>
      <span>{profile?.[f.id] || "-"}</span>
    </div>
  );

  return (
    <Layout
      heroDark
      hero={["Welcome,", fullName || "Trainer", "Your contribution helps build a more inclusive workplace."]}
    >
      <div className="td-page">
        <div className="td-info">
          <div className="td-info-card">
            <span className="td-info-ico"><PersonIcon /></span>
            <div><small>Role</small><b>Trainer</b></div>
          </div>
          <div className="td-info-card">
            <span className="td-info-ico"><CodeIcon /></span>
            <div><small>Trainer Code</small><b>{profile?.code || "-"}</b></div>
          </div>
        </div>

        <section className="td-section">
          <div className="td-tabhead">
            <span className="td-tab"><BadgeIcon /> Your Details</span>
            <span className="td-line" />
          </div>
          <div className="td-details">
            <div className="td-col">{LEFT.map(row)}</div>
            <div className="td-col">{RIGHT.map(row)}</div>
          </div>
        </section>

        <section className="td-section flat td-work">
          <div className="td-tabhead">
            <span className="td-tab"><WorkOutlineIcon /> My Work</span>
            <span className="td-line" />
          </div>
          <div style={{ marginTop: 14 }}><WorkSection role="Trainer" /></div>
        </section>
      </div>
    </Layout>
  );
}
