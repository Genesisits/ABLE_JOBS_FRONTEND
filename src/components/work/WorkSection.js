import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { CircularProgress } from "@mui/material";
import { MY_WORK } from "../../endpoints";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import HourglassTopIcon from "@mui/icons-material/HourglassTop";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import { viewingAsName } from "../admin/viewAs";
import "./work.css";

const MEDAL = { gold: "🥇", silver: "🥈", bronze: "🥉" };
const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

/* Dashboard body for a trainer ("Trainer") or a volunteer ("Volunteer").
   Counts and the main list only include entries the admin has approved. */
export default function WorkSection({ role }) {
  const isVol = role === "Volunteer";
  const adminViewing = !!viewingAsName(); // admin is looking at this dashboard: read-only
  const noun = isVol ? "activity" : "task";
  const token = localStorage.getItem("access_token");
  const headers = { Authorization: `Bearer ${token}` };

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", description: "", work_date: today(), hours: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const load = useCallback(() => {
    axios.get(MY_WORK, { headers })
      .then((r) => { setData(r.data); setError(""); })
      .catch((e) => setError(e.response?.status === 403 ? `This page can only be used by ${role.toLowerCase()}s.` : "Could not load your dashboard."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, role]);

  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.title.trim()) { setMsg({ type: "err", text: `Please enter what the ${noun} was.` }); return; }
    if (form.hours !== "" && !/^\d+(\.\d{1,2})?$/.test(form.hours)) { setMsg({ type: "err", text: "Hours can contain numbers only." }); return; }
    setSaving(true);
    setMsg({ type: "", text: "" });
    axios.post(MY_WORK, form, { headers })
      .then((r) => {
        setMsg({ type: "ok", text: r.data.message });
        setForm({ title: "", description: "", work_date: today(), hours: "" });
        load();
      })
      .catch((err) => setMsg({ type: "err", text: err.response?.data?.error || "Could not save. Please try again." }))
      .finally(() => setSaving(false));
  };

  if (loading) return <div className="wk-center"><CircularProgress size={32} /></div>;
  if (error) return <div className="wk-msg err" role="alert">{error}</div>;
  const s = data.stats;

  return (
    <div className="wk-wrap">
      <div className="wk-cards">
        <div className="wk-card blue"><span className="wk-ico"><CalendarMonthIcon /></span><div><b>{s.done}</b><span>{isVol ? "Activities Done" : "Tasks Done"}</span><small>{s.this_month} this month</small></div></div>
        <div className="wk-card orange"><span className="wk-ico"><AccessTimeIcon /></span><div><b>{s.hours}</b><span>Hours</span><small>approved only</small></div></div>
        {isVol
          ? <div className="wk-card green"><span className="wk-ico"><WorkspacePremiumIcon /></span><div><b>{s.medals}</b><span>Medals</span><small>{s.gold} 🥇 · {s.silver} 🥈 · {s.bronze} 🥉</small></div></div>
          : <div className="wk-card green"><span className="wk-ico"><CheckCircleIcon /></span><div><b>{s.this_month}</b><span>This Month</span><small>approved tasks</small></div></div>}
        <div className="wk-card violet"><span className="wk-ico"><HourglassTopIcon /></span><div><b>{s.pending}</b><span>Awaiting Approval</span><small>not counted yet</small></div></div>
      </div>

      {isVol && (
        <section className="wk-panel">
          <h3>My medals</h3>
          {data.medals.length === 0 ? <p className="wk-empty">No medals yet. The admin awards them for great volunteering.</p> : (
            <div className="wk-medals">
              {data.medals.map((m) => (
                <div key={m.id} className={`wk-medal ${m.level}`}>
                  <span className="wk-medal-ico">{MEDAL[m.level]}</span>
                  <div><b>{m.title}</b>{m.reason && <small>{m.reason}</small>}<small>{new Date(m.awarded_at).toLocaleDateString("en-IN")}</small></div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {!adminViewing && (
      <section className="wk-panel">
        <h3>Add {isVol ? "a volunteering activity" : "a task you did"}</h3>
        <form className="wk-form" onSubmit={submit} noValidate>
          <label className="wk-f wide"><span>{isVol ? "What did you do?" : "Task"}</span>
            <input value={form.title} onChange={set("title")} maxLength={255} placeholder={isVol ? "e.g. Helped at the job fair" : "e.g. Conducted Excel training batch"} /></label>
          <label className="wk-f"><span>Date</span><input type="date" max={today()} value={form.work_date} onChange={set("work_date")} /></label>
          <label className="wk-f"><span>Hours</span><input inputMode="decimal" placeholder="0" value={form.hours} onChange={set("hours")} /></label>
          <label className="wk-f wide"><span>Details (optional)</span>
            <textarea rows="2" value={form.description} onChange={set("description")} /></label>
          <div className="wk-actions">
            <button type="submit" className="wk-btn" disabled={saving}>{saving ? "Saving…" : "Submit for approval"}</button>
            {msg.text && <span className={`wk-msg ${msg.type}`} role="status">{msg.text}</span>}
          </div>
        </form>
      </section>
      )}

      <section className="wk-panel">
        <h3>{isVol ? "Approved activities" : "Approved tasks"}</h3>
        <List rows={data.approved} empty={`No approved ${noun}s yet.`} />
      </section>

      {data.pending.length > 0 && (
        <section className="wk-panel">
          <h3>Waiting for admin approval</h3>
          <List rows={data.pending} tag="Pending" />
        </section>
      )}
      {data.rejected.length > 0 && (
        <section className="wk-panel">
          <h3>Not approved</h3>
          <List rows={data.rejected} tag="Rejected" />
        </section>
      )}
    </div>
  );
}

function List({ rows, empty, tag }) {
  if (!rows.length) return <p className="wk-empty">{empty}</p>;
  return (
    <ul className="wk-list">
      {rows.map((r) => (
        <li key={r.id}>
          <div>
            <b>{r.title}</b>
            {r.description && <small>{r.description}</small>}
            <small>{fmtDate(r.work_date)}{r.hours ? ` · ${r.hours} h` : ""}{r.added_by === "admin" ? " · added by admin" : ""}</small>
          </div>
          {tag && <em className={tag.toLowerCase()}>{tag}</em>}
        </li>
      ))}
    </ul>
  );
}
