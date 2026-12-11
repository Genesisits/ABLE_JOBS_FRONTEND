import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { CircularProgress } from "@mui/material";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import CorporateFareIcon from "@mui/icons-material/CorporateFare";
import SportsGymnasticsIcon from "@mui/icons-material/SportsGymnastics";
import VolunteerActivismIcon from "@mui/icons-material/VolunteerActivism";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import GroupsIcon from "@mui/icons-material/Groups";
import PersonSearchIcon from "@mui/icons-material/PersonSearch";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DescriptionIcon from "@mui/icons-material/Description";
import RefreshIcon from "@mui/icons-material/Refresh";
import Layout from "../sidenav/Layout";
import { ADMIN_STATS } from "../../endpoints";
import "./dashboard.css";
import "./admin-dashboard.css";

const num = (n) => (Number(n) || 0).toLocaleString("en-IN");
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

const PEOPLE = [
  { key: "employees", label: "Employees", to: "/employee", icon: <PeopleAltIcon />, tone: "blue" },
  { key: "employers", label: "Employers", to: "/employers", icon: <CorporateFareIcon />, tone: "gold" },
  { key: "trainers", label: "Trainers", to: "/trainers", icon: <SportsGymnasticsIcon />, tone: "green" },
  { key: "volunteers", label: "Volunteers", to: "/volunteers", icon: <VolunteerActivismIcon />, tone: "violet" },
];

function Bar({ label, value, max, tone = "blue", note }) {
  return (
    <div className="ad-bar">
      <div className="ad-bar-top"><span>{label}</span><b>{num(value)}{note ? <small> {note}</small> : null}</b></div>
      <div className="ad-bar-track"><i className={`ad-fill ${tone}`} style={{ width: `${pct(value, max)}%` }} /></div>
    </div>
  );
}

export default function Dashboard() {
  const token = localStorage.getItem("access_token");
  const isAdmin = localStorage.getItem("is_admin") === "true";
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(isAdmin);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    axios
      .get(ADMIN_STATS, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => setData(r.data))
      .catch(() => setError("Could not load the dashboard. Please try again."))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { if (token && isAdmin) load(); }, [token, isAdmin, load]);

  if (!isAdmin) {
    return (
      <Layout>
        <div className="dashboardGen"><h3>Welcome to Able Jobs</h3></div>
      </Layout>
    );
  }

  const p = data?.people;
  const a = data?.applications;
  const j = data?.jobs;
  const withResume = data?.employees_with_resume || 0;
  const withoutResume = data?.employees_without_resume || 0;
  const empTotal = p?.employees?.total || 0;

  return (
    <Layout>
      <div className="ad-wrap">
        <div className="ad-head">
          <h2>Admin Dashboard</h2>
          <button type="button" className="ad-refresh" onClick={load} disabled={loading}><RefreshIcon /> Refresh</button>
        </div>

        {loading && <div className="ad-center"><CircularProgress size={32} /></div>}
        {error && <div className="ad-error" role="alert">{error}</div>}

        {data && !loading && (
          <>
            <div className="ad-grid4">
              {PEOPLE.map((r) => (
                <Link key={r.key} to={r.to} className={`ad-card ${r.tone}`}>
                  <span className="ad-ico">{r.icon}</span>
                  <b>{num(p[r.key].total)}</b>
                  <span>{r.label}</span>
                  <small>{num(p[r.key].active)} active · {num(p[r.key].pending)} pending</small>
                </Link>
              ))}
            </div>

            <div className="ad-grid4">
              <div className="ad-card plain"><span className="ad-ico"><WorkOutlineIcon /></span><b>{num(j.total)}</b><span>Jobs posted</span><small>{num(j.active)} active</small></div>
              <div className="ad-card plain"><span className="ad-ico"><GroupsIcon /></span><b>{num(a.total)}</b><span>Applications</span><small>{num(a.last_7_days)} in last 7 days</small></div>
              <div className="ad-card plain"><span className="ad-ico"><PersonSearchIcon /></span><b>{num(a.shortlisted)}</b><span>Shortlisted</span><small>{pct(a.shortlisted, a.total)}% of applications</small></div>
              <div className="ad-card plain"><span className="ad-ico"><CheckCircleIcon /></span><b>{num(a.onboarded)}</b><span>Onboarded</span><small>{pct(a.onboarded, a.total)}% of applications</small></div>
            </div>

            <div className="ad-grid2">
              <section className="ad-panel">
                <h3>Hiring funnel</h3>
                <Bar label="Applications" value={a.total} max={a.total} />
                <Bar label="Shortlisted" value={a.shortlisted} max={a.total} tone="gold" />
                <Bar label="Onboarded" value={a.onboarded} max={a.total} tone="green" />
              </section>

              <section className="ad-panel">
                <h3>Account status</h3>
                {PEOPLE.map((r) => (
                  <Bar key={r.key} label={r.label} value={p[r.key].active} max={p[r.key].total} tone={r.tone}
                       note={`of ${num(p[r.key].total)} active`} />
                ))}
              </section>

              <section className="ad-panel">
                <h3><DescriptionIcon /> Employee resumes</h3>
                <Bar label="With resume" value={withResume} max={empTotal} tone="green" />
                <Bar label="Without resume" value={withoutResume} max={empTotal} tone="gold" />
              </section>

              <section className="ad-panel">
                <h3>Recently registered</h3>
                <ul className="ad-recent">
                  {PEOPLE.flatMap((r) => (data.recent?.[r.key] || []).slice(0, 2).map((x) => (
                    <li key={r.key + x.code}>
                      <span><b>{x.name}</b><small>{r.label.slice(0, -1)} · {x.email}</small></span>
                      <em className={x.is_active ? "on" : "off"}>{x.is_active ? "Active" : "Pending"}</em>
                    </li>
                  )))}
                </ul>
                <Link to="/peopleadded" className="ad-more">See everyone added →</Link>
              </section>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}