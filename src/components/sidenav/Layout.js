import * as React from "react";
import Sidenav from "./Sidenav";
import useRole from "../ajhdash/useRole";
import { viewingAsName, backToAdmin } from "../admin/viewAs";
import "../ajhdash/dashboard-theme.css";

// Hero copy per page: [line 1, gold line 2, subtitle]
const HERO = {
  "/findajob": ["Find Your Dream Job", "Build a Better Future", "Inclusive Employment for a More Equal Society"],
  "/applied": ["Track Your", "Applications", "See where every application stands"],
  "/shortlist": ["You Made", "the Shortlist", "Employers are interested in your profile"],
  "/onboard": ["Welcome", "On Board", "Your journey with your new team begins here"],
  "/uploadresume": ["Showcase", "Your Talent", "Keep your resume up to date"],
  "/jobs": ["Hire Great Talent", "Build an Inclusive Team", "Post jobs and reach differently abled candidates"],
  "/shortlisted": ["Your Shortlisted", "Candidates", "Review and onboard the best fit"],
  "/reports": ["Hiring Insights", "At a Glance", "Applications, shortlists and onboarding in one place"],
  "/employee": ["Our Registered", "Employees", "Browse candidates and open their dashboards"],
  "/employers": ["Partner", "Employers", "Review companies, documents and posted jobs"],
  "/peopleadded": ["People", "Added", "See everyone who has joined Able Jobs Hub"],
  "/volunteerdashboard": ["Serve. Inspire.", "Make a Difference.", "Your volunteering and medals in one place"],
  "/bulkmail": ["Email", "Trainers & Volunteers", "Send a message with attachments to many people at once"],
  "/workapprovals": ["Work &", "Medals", "Approve work, add tasks and award medals"],
  "/trainerdashboard": ["Train. Guide.", "Empower.", "Support candidates on their path to work"],
};
const DEFAULT_HERO = ["Welcome to", "Able Jobs Hub", "Inclusive Employment for a More Equal Society"];

// Mobile overflow fix (self-contained, independent of the CSS file)
const FIX = `
.ajh-main{min-width:0;max-width:100%}
.ajh-main>*{min-width:0;max-width:100%;box-sizing:border-box}
.ajh-footer-strip{margin:8px 0 0!important}
.ajh-main .MuiPaper-root,.ajh-main .MuiTableContainer-root{max-width:100%}
.ajh-footer-strip { background: linear-gradient(100deg, transparent 0%, var(--ajh-navy) 40.2%);}
@media (max-width:1000px){
  .ajh-main .MuiTable-root.ajh-stack{min-width:0!important}
  .ajh-main .MuiTablePagination-toolbar{flex-wrap:wrap;justify-content:flex-end;padding-left:8px}
  .ajh-main .MuiTablePagination-spacer{display:none}
  .ajh-side{width:95%}
}`;

export default function Layout({ children, bare = false, hideLogout = false, hero, heroDark = false }) {
  const { pathname } = useRole();
  const [l1, l2, sub] = hero || HERO[pathname] || DEFAULT_HERO;
  const viewingAs = viewingAsName();

  return (
    <div className="ajh-shell">
      <style>{FIX}</style>
      <Sidenav hideLogout={hideLogout} />
      <main className="ajh-main">
        {viewingAs && (
          <div
            role="status"
            style={{
              display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between",
              gap: 8, padding: "8px 16px", background: "#fff4d6", color: "#5c4400",
              borderBottom: "1px solid #f0d58a", fontSize: "0.9rem",
            }}
          >
            <span>Admin view: you are looking at <b>{viewingAs}</b>&rsquo;s dashboard.</span>
            <button
              type="button"
              onClick={() => backToAdmin()}
              style={{
                border: "1px solid #5c4400", background: "#fff", color: "#5c4400",
                borderRadius: 6, padding: "4px 12px", cursor: "pointer", fontWeight: 600,
              }}
            >
              Back to admin
            </button>
          </div>
        )}
        <section className={`ajh-hero${heroDark ? " ajh-hero-dark" : ""}`}>
          <div className="ajh-hero-text">
            <h1>{l1}<span>{l2}</span></h1>
            <p>{sub}</p>
          </div>
          <div className="ajh-hero-art" role="img" aria-label="Smiling professional working on a laptop" />
        </section>
        {bare ? children : <div className="ajh-content-pad">{children}</div>}
        <div className="ajh-footer-strip">
          Equal Opportunity<i>•</i>Inclusive Growth<i>•</i>A Stronger Tomorrow
        </div>
      </main>
    </div>
  );
}