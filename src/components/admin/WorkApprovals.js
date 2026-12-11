import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { CircularProgress } from "@mui/material";
import Layout from "../sidenav/Layout";
import { ADMIN_WORK, ADMIN_WORK_REVIEW, ADMIN_MEDAL } from "../../endpoints";
import "../work/work.css";

const MEDAL = { gold: "🥇", silver: "🥈", bronze: "🥉" };
const today = () => new Date().toISOString().slice(0, 10);
const fmt = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

export default function WorkApprovals() {
  const token = localStorage.getItem("access_token");
  const isAdmin = localStorage.getItem("is_admin") === "true";
  const headers = { Authorization: `Bearer ${token}` };

  const [tab, setTab] = useState("pending");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [task, setTask] = useState({ who: "", title: "", description: "", work_date: today(), hours: "" });
  const [medal, setMedal] = useState({ user_code: "", level: "gold", title: "", reason: "" });

  const load = useCallback((status = tab) => {
    axios.get(ADMIN_WORK, { headers, params: { status } })
      .then((r) => setData(r.data))
      .catch(() => setMsg({ type: "err", text: "Could not load. Please try again." }))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, tab]);

  useEffect(() => { if (token && isAdmin) load(tab); }, [tab, token, isAdmin, load]);

  if (!token || !isAdmin) {
    return (
      <Layout hideLogout>
        <div className="wk-panel"><h3>Access restricted</h3><p>This page can only be accessed by admins.</p><Link to="/login" className="ajh-btn ajh-signin">Go to sign in</Link></div>
      </Layout>
    );
  }

  const say = (type, text) => setMsg({ type, text });
  const fail = (e) => say("err", e.response?.data?.error || "Something went wrong. Please try again.");

  const review = (id, action) =>
    axios.post(`${ADMIN_WORK_REVIEW}${id}/`, { action }, { headers })
      .then((r) => { say("ok", r.data.message); load(); })
      .catch(fail);

  const addTask = (e) => {
    e.preventDefault();
    if (!task.who) return say("err", "Choose a trainer or volunteer.");
    const [user_type, user_code] = task.who.split("|");
    axios.post(ADMIN_WORK, { user_type, user_code, title: task.title, description: task.description, work_date: task.work_date, hours: task.hours }, { headers })
      .then((r) => { say("ok", r.data.message); setTask({ ...task, title: "", description: "", hours: "" }); load(); })
      .catch(fail);
  };

  const giveMedal = (e) => {
    e.preventDefault();
    axios.post(ADMIN_MEDAL, medal, { headers })
      .then((r) => { say("ok", r.data.message); setMedal({ ...medal, title: "", reason: "" }); load(); })
      .catch(fail);
  };

  const removeMedal = (id) =>
    axios.delete(ADMIN_MEDAL, { headers, data: { id } })
      .then((r) => { say("ok", r.data.message); load(); })
      .catch(fail);

  const volunteers = (data?.people || []).filter((p) => p.user_type === "Volunteer");

  return (
    <Layout>
      <div className="wk-wrap">
        {msg.text && <div className={`wk-msg ${msg.type}`} role="status">{msg.text}</div>}
        {loading && <div className="wk-center"><CircularProgress size={32} /></div>}

        {data && (
          <>
            <section className="wk-panel">
              <h3>Work entries</h3>
              <div className="wk-tabs">
                {["pending", "approved", "rejected"].map((s) => (
                  <button key={s} type="button" className={`wk-tab${tab === s ? " on" : ""}`} onClick={() => setTab(s)}>
                    {s[0].toUpperCase() + s.slice(1)} ({data.counts[s]})
                  </button>
                ))}
              </div>
              {data.entries.length === 0 ? <p className="wk-empty">Nothing here.</p> : (
                <ul className="wk-list">
                  {data.entries.map((r) => (
                    <li key={r.id}>
                      <div>
                        <b>{r.title}</b>
                        <small>{r.user_name} · {r.user_type} · {fmt(r.work_date)}{r.hours ? ` · ${r.hours} h` : ""}{r.added_by === "admin" ? " · added by admin" : ""}</small>
                        {r.description && <small>{r.description}</small>}
                      </div>
                      <div className="wk-row-actions">
                        {r.status !== "approved" && <button type="button" className="wk-btn ok sm" onClick={() => review(r.id, "approve")}>Approve</button>}
                        {r.status !== "rejected" && <button type="button" className="wk-btn bad sm" onClick={() => review(r.id, "reject")}>Reject</button>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="wk-grid2">
              <section className="wk-panel">
                <h3>Add a task / activity for someone</h3>
                <form className="wk-form" style={{ gridTemplateColumns: "1fr 1fr" }} onSubmit={addTask} noValidate>
                  <label className="wk-f wide"><span>Trainer or volunteer</span>
                    <select value={task.who} onChange={(e) => setTask({ ...task, who: e.target.value })}>
                      <option value="">Select person</option>
                      {data.people.map((p) => <option key={p.user_type + p.code} value={`${p.user_type}|${p.code}`}>{p.name} ({p.user_type})</option>)}
                    </select></label>
                  <label className="wk-f wide"><span>Task</span><input value={task.title} onChange={(e) => setTask({ ...task, title: e.target.value })} maxLength={255} /></label>
                  <label className="wk-f"><span>Date</span><input type="date" max={today()} value={task.work_date} onChange={(e) => setTask({ ...task, work_date: e.target.value })} /></label>
                  <label className="wk-f"><span>Hours</span><input inputMode="decimal" value={task.hours} onChange={(e) => setTask({ ...task, hours: e.target.value })} /></label>
                  <label className="wk-f wide"><span>Details (optional)</span><textarea rows="2" value={task.description} onChange={(e) => setTask({ ...task, description: e.target.value })} /></label>
                  <div className="wk-actions"><button type="submit" className="wk-btn">Add (approved)</button></div>
                </form>
              </section>

              <section className="wk-panel">
                <h3>Award a medal to a volunteer</h3>
                <form className="wk-form" style={{ gridTemplateColumns: "1fr 1fr" }} onSubmit={giveMedal} noValidate>
                  <label className="wk-f wide"><span>Volunteer</span>
                    <select value={medal.user_code} onChange={(e) => setMedal({ ...medal, user_code: e.target.value })}>
                      <option value="">Select volunteer</option>
                      {volunteers.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
                    </select></label>
                  <label className="wk-f"><span>Medal</span>
                    <select value={medal.level} onChange={(e) => setMedal({ ...medal, level: e.target.value })}>
                      <option value="gold">🥇 Gold</option><option value="silver">🥈 Silver</option><option value="bronze">🥉 Bronze</option>
                    </select></label>
                  <label className="wk-f"><span>Title</span><input value={medal.title} onChange={(e) => setMedal({ ...medal, title: e.target.value })} maxLength={255} placeholder="e.g. Star Volunteer" /></label>
                  <label className="wk-f wide"><span>Reason (optional)</span><input value={medal.reason} onChange={(e) => setMedal({ ...medal, reason: e.target.value })} /></label>
                  <div className="wk-actions"><button type="submit" className="wk-btn">Award medal</button></div>
                </form>
                {data.medals.length > 0 && (
                  <ul className="wk-list" style={{ marginTop: 12 }}>
                    {data.medals.slice(0, 8).map((m) => (
                      <li key={m.id}>
                        <div><b>{MEDAL[m.level]} {m.title}</b><small>{m.user_name}</small></div>
                        <button type="button" className="wk-btn ghost sm" onClick={() => removeMedal(m.id)}>Remove</button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
