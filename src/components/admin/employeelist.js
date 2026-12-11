import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import TablePagination from "@mui/material/TablePagination";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import PhoneIcon from "@mui/icons-material/Phone";
import PlaceIcon from "@mui/icons-material/Place";
import ScheduleIcon from "@mui/icons-material/Schedule";
import TranslateIcon from "@mui/icons-material/Translate";
import AccessibleIcon from "@mui/icons-material/Accessible";
import DescriptionIcon from "@mui/icons-material/Description";
import VideocamIcon from "@mui/icons-material/Videocam";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import Layout from "../sidenav/Layout";
import { ADIMN_EMPLOYEE_LIST, BASE_URL } from "../../endpoints";
import { openDashboardAs } from "./viewAs";
import { notify } from "../notify/Notify";
import "./employeelist.css";

const FILTERS = [
  ["all", "All"],
  ["active", "Active"],
  ["pending", "Pending"],
  ["resume", "With resume"],
];

const fullName = (r) => `${r.first_name || ""} ${r.last_name || ""}`.trim() || r.email || "Unnamed";
const initials = (r) =>
  (`${(r.first_name || "")[0] || ""}${(r.last_name || "")[0] || ""}` || (r.email || "?")[0]).toUpperCase();
// same person -> same avatar colour (6 tones, see employeelist.css)
const toneOf = (key) => {
  let h = 0;
  for (const c of String(key || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 6;
};
const splitSkills = (s) =>
  String(s || "").split(/[,;\n|]/).map((x) => x.trim()).filter(Boolean);
const isYes = (v) => v === true || /^(true|yes|y|1)$/i.test(String(v || ""));
const place = (r) => [r.state, r.country].filter(Boolean).join(", ");

function Info({ icon, children }) {
  if (!children) return null;
  return (
    <div className="el-info">
      <span className="el-info-ico">{icon}</span>
      <span className="el-info-text">{children}</span>
    </div>
  );
}

export default function EmployeeList() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(12);
  const [opening, setOpening] = useState(null); // code of the employee whose dashboard is opening

  const load = useCallback(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    axios
      .get(ADIMN_EMPLOYEE_LIST, { timeout: 15000 }) // never spin forever
      .then((res) => { if (!cancelled) setRows(Array.isArray(res.data) ? res.data : []); })
      .catch((err) => {
        console.log(err);
        if (cancelled) return;
        setError(
          err.response
            ? `The server answered with an error (${err.response.status}). Please try again.`
            : `Could not reach the server at ${BASE_URL}. Check that the backend is running and that ` +
            `REACT_APP_API_BASE_URL (or the address in endpoints.js) matches its current IP.`
        );
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => load(), [load]);
  useEffect(() => { setPage(0); }, [query, filter, rowsPerPage]);

  const counts = useMemo(() => ({
    all: rows.length,
    active: rows.filter((r) => r.is_active).length,
    pending: rows.filter((r) => !r.is_active).length,
    resume: rows.filter((r) => r.resume).length,
  }), [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "active" && !r.is_active) return false;
      if (filter === "pending" && r.is_active) return false;
      if (filter === "resume" && !r.resume) return false;
      if (!q) return true;
      return [fullName(r), r.email, r.mobile_number, r.skills, r.state, r.country, r.code, r.languages_known]
        .some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [rows, query, filter]);

  const pageRows = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // Admin opens this employee's own dashboard
  const openEmployeeDashboard = (row) => {
    setOpening(row.code);
    openDashboardAs({ userType: "employee", code: row.code }).catch((err) => {
      setOpening(null);
      notify.error(
        err?.response?.data?.error || "Could not open this employee's dashboard.",
        { title: "Dashboard" }
      );
    });
  };

  const stats = [
    ["blue", <PeopleAltIcon />, counts.all, "Total employees"],
    ["green", <CheckCircleIcon />, counts.active, "Active"],
    ["gold", <HourglassEmptyIcon />, counts.pending, "Pending verification"],
    ["violet", <DescriptionIcon />, counts.resume, "Resume uploaded"],
  ];

  return (
    <Layout>
      <div className="el-page">
        {/* title + search */}
        <div className="el-top">
          <div>
            <h2 className="el-title">Employees</h2>
            <p className="el-sub">Browse registered candidates and open any employee&rsquo;s own dashboard.</p>
          </div>
          <label className="el-search">
            <SearchIcon className="el-search-ico" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, skill, state..."
              aria-label="Search employees"
            />
            {query && (
              <button type="button" className="el-search-clear" onClick={() => setQuery("")} aria-label="Clear search">
                <CloseIcon fontSize="small" />
              </button>
            )}
          </label>
        </div>

        {/* quick numbers */}
        <div className="el-stats">
          {stats.map(([tone, icon, n, label]) => (
            <div className="el-stat" key={label}>
              <span className={`el-stat-ico el-tone-${tone}`}>{icon}</span>
              <div>
                <b>{n}</b>
                <small>{label}</small>
              </div>
            </div>
          ))}
        </div>

        {/* filters */}
        <div className="el-chips" role="tablist" aria-label="Filter employees">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              className={`el-chip${filter === key ? " active" : ""}`}
              onClick={() => setFilter(key)}
            >
              {label}
              <span className="el-chip-count">{counts[key]}</span>
            </button>
          ))}
        </div>

        {/* content */}
        {loading ? (
          <div className="el-grid" aria-busy="true" aria-label="Loading employees">
            {Array.from({ length: 6 }).map((_, i) => (
              <div className="el-card el-skel" key={i}>
                <div className="el-card-top">
                  <span className="el-skel-box el-skel-av" />
                  <div className="el-who">
                    <span className="el-skel-box el-skel-line" style={{ width: "60%" }} />
                    <span className="el-skel-box el-skel-line" style={{ width: "85%" }} />
                  </div>
                </div>
                <span className="el-skel-box el-skel-line" style={{ width: "70%" }} />
                <span className="el-skel-box el-skel-line" style={{ width: "50%" }} />
                <span className="el-skel-box el-skel-btn" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="el-state el-empty">
            <h3>Something went wrong</h3>
            <p>{error}</p>
            <button type="button" className="el-btn el-btn-primary" onClick={() => load()}>Try again</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="el-state el-empty">
            <h3>No employees found</h3>
            <p>{rows.length ? "Try a different search or filter." : "No one has registered as an employee yet."}</p>
            {(query || filter !== "all") && (
              <button type="button" className="el-btn el-btn-ghost" onClick={() => { setQuery(""); setFilter("all"); }}>
                Clear search and filters
              </button>
            )}
          </div>
        ) : (
          <div className="el-grid">
            {pageRows.map((r) => {
              const skills = splitSkills(r.skills);
              const shown = skills.slice(0, 4);
              return (
                <article className="el-card" key={r.code || r.email}>
                  <header className="el-card-top">
                    <span className={`el-av el-av-${toneOf(r.code || r.email)}`}>{initials(r)}</span>
                    <div className="el-who">
                      <h3 className="el-name" title={fullName(r)}>{fullName(r)}</h3>
                      <a className="el-mail" href={`mailto:${r.email}`} title={r.email}>{r.email}</a>
                    </div>
                    <span className={`el-pill ${r.is_active ? "el-pill-active" : "el-pill-pending"}`}>
                      {r.is_active ? "Active" : "Pending"}
                    </span>
                  </header>

                  <div className="el-infos">
                    <Info icon={<PhoneIcon />}>{r.mobile_number}</Info>
                    <Info icon={<PlaceIcon />}>{place(r)}</Info>
                    <Info icon={<ScheduleIcon />}>{r.availability_of_work}</Info>
                    <Info icon={<TranslateIcon />}>{r.languages_known}</Info>
                    <Info icon={<AccessibleIcon />}>{r.disability}</Info>
                  </div>

                  {(shown.length > 0 || isYes(r.willing_to_relocate)) && (
                    <div className="el-skills">
                      {shown.map((s) => <span className="el-skill" key={s}>{s}</span>)}
                      {skills.length > shown.length && (
                        <span className="el-skill el-skill-more" title={skills.slice(4).join(", ")}>
                          +{skills.length - shown.length}
                        </span>
                      )}
                      {isYes(r.willing_to_relocate) && <span className="el-skill el-skill-reloc">Open to relocate</span>}
                    </div>
                  )}

                  <footer className="el-actions">
                    <button
                      type="button"
                      className="el-btn el-btn-primary"
                      disabled={opening === r.code}
                      onClick={() => openEmployeeDashboard(r)}
                    >
                      <DashboardIcon />
                      {opening === r.code ? "Opening..." : "Dashboard"}
                    </button>
                    <button
                      type="button"
                      className="el-btn el-btn-ghost"
                      disabled={!r.resume}
                      title={r.resume ? "Open resume" : "No resume uploaded"}
                      onClick={() => window.open(r.resume, "_blank", "noopener")}
                    >
                      <DescriptionIcon />
                      Resume
                    </button>
                    {r.video_resume && (
                      <button
                        type="button"
                        className="el-btn el-btn-ghost"
                        title="Open video resume"
                        onClick={() => window.open(r.video_resume, "_blank", "noopener")}
                      >
                        <VideocamIcon />
                        Video
                      </button>
                    )}
                  </footer>
                </article>
              );
            })}
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="el-pager">
            <TablePagination
              rowsPerPageOptions={[12, 24, 48]}
              component="div"
              count={filtered.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(e, p) => setPage(p)}
              onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
              labelRowsPerPage="Per page"
            />
          </div>
        )}
      </div>
    </Layout>
  );
}