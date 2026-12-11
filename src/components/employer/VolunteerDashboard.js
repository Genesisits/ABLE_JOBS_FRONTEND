import * as React from "react";
import { Link } from "react-router-dom";
import Paper from "@mui/material/Paper";
import Layout from "../sidenav/Layout";
import WorkSection from "../work/WorkSection";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import "./reports.css";
import "./trainer-dashboard.css";

export default function VolunteerDashboard() {
  const signedIn = !!localStorage.getItem("access_token");
  const allowed = signedIn && localStorage.getItem("is_volunteer") === "true";

  if (!allowed) {
    return (
      <Layout hideLogout>
        <div className="reports-page">
          <Paper sx={{ p: 4, textAlign: "center", maxWidth: 520, mx: "auto", mt: 6 }}>
            <h2 style={{ marginTop: 0 }}>Access restricted</h2>
            <p style={{ color: "#5a6070" }}>
              {signedIn ? "This page can only be accessed by volunteers." : "Please sign in with a volunteer account to view this page."}
            </p>
            {!signedIn && <Link to="/login" className="ajh-btn ajh-signin">Go to sign in</Link>}
          </Paper>
        </div>
      </Layout>
    );
  }

  return (
    <Layout heroDark hero={["Welcome,", "Volunteer", "Your time and effort make a real difference."]}>
      <div className="td-page">
        <section className="td-section flat">
          <div className="td-tabhead">
            <span className="td-tab"><WorkOutlineIcon /> My Volunteering</span>
            <span className="td-line" />
          </div>
          <div style={{ marginTop: 14 }}><WorkSection role="Volunteer" /></div>
        </section>
      </div>
    </Layout>
  );
}
