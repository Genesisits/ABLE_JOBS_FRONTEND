import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { CircularProgress } from "@mui/material";
import Layout from "../sidenav/Layout";
import { ADMIN_BULK_MAIL } from "../../endpoints";
import "./bulkmail.css";

const MAX_FILES = 10;
const MAX_TOTAL = 20 * 1024 * 1024;
const size = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const EMOJIS = ["😀", "😊", "👍", "🙏", "🎉", "✅", "📅", "📎", "❤️", "🌟"];

const PlaneIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
    <path d="M4 28 60 6 46 58 30 40z" fill="#fff" />
    <path d="M30 40 60 6 24 34z" fill="#c9d8ff" />
    <path d="M30 40l-2 14 10-10z" fill="#9db6f5" />
  </svg>
);
const EnvelopeArt = () => (
  <svg className="bm-env" viewBox="0 0 200 130" aria-hidden="true">
    <path d="M10 30 80 78 10 120z" fill="rgba(255,255,255,.35)" />
    <rect x="62" y="30" width="116" height="84" rx="10" fill="#f6b21b" />
    <path d="M62 38 120 82 178 38" fill="none" stroke="#fde08a" strokeWidth="6" strokeLinejoin="round" />
    <path d="M62 112 112 74M178 112 128 74" stroke="#e29a0c" strokeWidth="4" fill="none" />
    <circle cx="170" cy="30" r="14" fill="#e11d2e" />
    <text x="170" y="36" textAnchor="middle" fontSize="17" fontWeight="700" fill="#fff">1</text>
  </svg>
);

function Toolbtn({ title, onClick, children }) {
  // onMouseDown + preventDefault keeps the text selection inside the editor
  return (
    <button type="button" className="bm-tb" title={title} aria-label={title}
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}>{children}</button>
  );
}

export default function BulkMail() {
  const token = localStorage.getItem("access_token");
  const isAdmin = localStorage.getItem("is_admin") === "true";
  const headers = { Authorization: `Bearer ${token}` };
  const fileInput = useRef(null);
  const editor = useRef(null);

  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [audience, setAudience] = useState("all"); // all | selected | trainers | volunteers | employers
  const [picked, setPicked] = useState(new Set());
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all"); // picker filter: all | Trainer | Volunteer | Employer
  const [subject, setSubject] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [files, setFiles] = useState([]);
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [failed, setFailed] = useState([]);
  const [sentTo, setSentTo] = useState([]);
  const [, bump] = useState(0);

  useEffect(() => {
    if (!token || !isAdmin) return;
    axios.get(ADMIN_BULK_MAIL, { headers })
      .then((r) => setPeople(r.data))
      .catch(() => setMsg({ type: "err", text: "Could not load the people list." }))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, isAdmin]);

  const count = (kind) => people.filter((p) => p.user_type === kind).length;
  const inAudience = useMemo(() => {
    if (audience === "all" || audience === "selected") return people;
    const kind = { trainers: "Trainer", volunteers: "Volunteer", employers: "Employer", employees: "Employee" }[audience];
    return people.filter((p) => p.user_type === kind);
  }, [people, audience]);
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return people.filter((p) => (tab === "all" || p.user_type === tab) && (!q || `${p.name} ${p.email}`.toLowerCase().includes(q)));
  }, [people, tab, search]);
  const allShownPicked = visible.length > 0 && visible.every((p) => picked.has(p.code));
  const toggleShown = () => {
    const next = new Set(picked);
    visible.forEach((p) => (allShownPicked ? next.delete(p.code) : next.add(p.code)));
    setPicked(next);
  };
  const recipients = audience === "selected" ? people.filter((p) => picked.has(p.code)) : inAudience;
  const total = files.reduce((n, f) => n + f.size, 0);

  if (!token || !isAdmin) {
    return (
      <Layout hideLogout>
        <style>{".ajh-hero{display:none}"}</style>
        <div className="bm-card"><h3>Access restricted</h3><p>This page can only be accessed by admins.</p><Link to="/login" className="ajh-btn ajh-signin">Go to sign in</Link></div>
      </Layout>
    );
  }

  const toggle = (code) => {
    const next = new Set(picked);
    next.has(code) ? next.delete(code) : next.add(code);
    setPicked(next);
  };
  const exec = (cmd, val) => { editor.current && editor.current.focus(); document.execCommand(cmd, false, val); bump((n) => n + 1); };
  const addLink = () => {
    const url = window.prompt("Link address (https://…)");
    if (url && /^(https?:|mailto:)/i.test(url.trim())) exec("createLink", url.trim());
    else if (url) setMsg({ type: "err", text: "Links must start with https://, http:// or mailto:" });
  };
  const addImage = () => {
    const url = window.prompt("Image address (https://… .jpg / .png)");
    if (url && /^https?:\/\//i.test(url.trim())) exec("insertImage", url.trim());
    else if (url) setMsg({ type: "err", text: "Images must be a web address starting with https://" });
  };

  const addFiles = (e) => {
    const next = [...files];
    for (const f of Array.from(e.target.files || [])) {
      if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    }
    e.target.value = "";
    if (next.length > MAX_FILES) return setMsg({ type: "err", text: `You can attach up to ${MAX_FILES} files.` });
    if (next.reduce((n, f) => n + f.size, 0) > MAX_TOTAL) return setMsg({ type: "err", text: "Attachments are too large. Keep the total under 20 MB." });
    setMsg({ type: "", text: "" });
    setFiles(next);
  };

  const send = (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    setFailed([]);
    setSentTo([]);
    const html = editor.current ? editor.current.innerHTML : "";
    const text = editor.current ? editor.current.innerText.trim() : "";
    if (!subject.trim() || !text) return setMsg({ type: "err", text: "Please enter a subject and a message." });
    if (!recipients.length) return setMsg({ type: "err", text: audience === "selected" ? "Choose at least one person." : "There is nobody to send to." });
    if (!window.confirm(`Send this email to ${recipients.length} ${recipients.length === 1 ? "person" : "people"}?`)) return;

    const fd = new FormData();
    fd.append("audience", audience === "selected" ? "all" : audience);
    fd.append("subject", subject.trim());
    fd.append("body_html", html);
    if (audience === "selected") picked.forEach((c) => fd.append("codes", c));
    files.forEach((f) => fd.append("attachments", f));

    setSending(true);
    axios.post(ADMIN_BULK_MAIL, fd, { headers })
      .then((r) => {
        setMsg({ type: r.data.failed_count ? "err" : "ok", text: r.data.message });
        setFailed(r.data.failed || []);
        setSentTo(r.data.recipients || []);
        if (!r.data.failed_count) {
          setSubject(""); setFiles([]); setPicked(new Set());
          if (editor.current) editor.current.innerHTML = "";
        }
      })
      .catch((err) => setMsg({ type: "err", text: err.response?.data?.error || "Could not send. Please try again." }))
      .finally(() => setSending(false));
  };

  const pills = [
    ["all", `All Users (${people.length})`],
    ["selected", "Selected Users"],
    ["trainers", `Trainers (${count("Trainer")})`],
    ["volunteers", `Volunteers (${count("Volunteer")})`],
    ["employers", `Employers (${count("Employer")})`],
    ["employees", `Job Seekers (${count("Employee")})`],
  ];
  const empty = !editor.current || !editor.current.innerText.trim();

  return (
    <Layout>
      <style>{".ajh-hero{display:none}"}</style>
      <div className="bm-wrap">
        <header className="bm-banner">
          <PlaneIcon className="bm-plane" />
          <div className="bm-banner-text">
            <h1>Send <span>Email</span></h1>
            <p>Connect with people easily and efficiently</p>
          </div>
          <EnvelopeArt />
        </header>

        <form className="bm-card" onSubmit={send}>
          {loading ? <div className="bm-center"><CircularProgress size={28} /></div> : (
            <>
              <div className="bm-row2">
                <label className="bm-label">Send to</label>
                <div className="bm-pills" role="group" aria-label="Send to">
                  {pills.map(([v, l]) => (
                    <button type="button" key={v} className={audience === v ? "on" : ""} aria-pressed={audience === v}
                      onClick={() => setAudience(v)}>{l}</button>
                  ))}
                </div>
              </div>

              {audience === "selected" && (
                <div className="bm-pick">
                  <div className="bm-pick-top">
                    <div className="bm-tabs" role="tablist">
                      {[["all", "All", people.length], ["Trainer", "Trainers", count("Trainer")], ["Volunteer", "Volunteers", count("Volunteer")], ["Employer", "Employers", count("Employer")], ["Employee", "Job Seekers", count("Employee")]].map(([v, l, n]) => (
                        <button type="button" role="tab" aria-selected={tab === v} key={v} className={tab === v ? "on" : ""} onClick={() => setTab(v)}>{l} <b>{n}</b></button>
                      ))}
                    </div>
                    <input className="bm-search" placeholder="🔍 Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
                  </div>
                  <div className="bm-pick-bar">
                    <label className="bm-all">
                      <input type="checkbox" checked={allShownPicked} onChange={toggleShown} disabled={!visible.length} />
                      Select all shown ({visible.length})
                    </label>
                    <span className="bm-count">{picked.size} selected</span>
                    {picked.size > 0 && <button type="button" className="bm-clear" onClick={() => setPicked(new Set())}>Clear</button>}
                  </div>
                  <div className="bm-cards">
                    {visible.map((p) => (
                      <label key={p.code} className={`bm-person${picked.has(p.code) ? " on" : ""}`}>
                        <input type="checkbox" checked={picked.has(p.code)} onChange={() => toggle(p.code)} />
                        <span className={`bm-av ${p.user_type}`} aria-hidden="true">{(p.name || p.email).charAt(0).toUpperCase()}</span>
                        <span className="bm-pi">
                          <strong>{p.name}</strong>
                          <small>{p.email}</small>
                        </span>
                        <span className={`bm-badge ${p.user_type}`}>{p.user_type}</span>
                      </label>
                    ))}
                    {!visible.length && <div className="bm-empty">No one found.</div>}
                  </div>
                </div>
              )}

              <div className="bm-row2">
                <label className="bm-label" htmlFor="bm-subject">Subject</label>
                <div className="bm-subject">
                  <span className="bm-mail" aria-hidden="true">✉</span>
                  <input id="bm-subject" maxLength={200} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Enter email subject..." />
                </div>
              </div>

              <div className="bm-row2 top">
                <label className="bm-label">Message</label>
                <div className="bm-editor">
                  <div className="bm-toolbar">
                    <Toolbtn title="Bold" onClick={() => exec("bold")}><b>B</b></Toolbtn>
                    <Toolbtn title="Italic" onClick={() => exec("italic")}><i>I</i></Toolbtn>
                    <Toolbtn title="Underline" onClick={() => exec("underline")}><u>U</u></Toolbtn>
                    <span className="bm-sep" />
                    <Toolbtn title="Bulleted list" onClick={() => exec("insertUnorderedList")}>•≡</Toolbtn>
                    <Toolbtn title="Numbered list" onClick={() => exec("insertOrderedList")}>1≡</Toolbtn>
                    <Toolbtn title="Align left" onClick={() => exec("justifyLeft")}>⯇</Toolbtn>
                    <Toolbtn title="Align center" onClick={() => exec("justifyCenter")}>≡</Toolbtn>
                    <span className="bm-sep" />
                    <Toolbtn title="Insert link" onClick={addLink}>🔗</Toolbtn>
                    <Toolbtn title="Insert image from web address" onClick={addImage}>🖼</Toolbtn>
                    <span className="bm-emoji-wrap">
                      <Toolbtn title="Emoji" onClick={() => setEmojiOpen(!emojiOpen)}>☺</Toolbtn>
                      {emojiOpen && (
                        <div className="bm-emoji">
                          {EMOJIS.map((em) => (
                            <button type="button" key={em} onMouseDown={(e) => { e.preventDefault(); exec("insertText", em); setEmojiOpen(false); }}>{em}</button>
                          ))}
                        </div>
                      )}
                    </span>
                  </div>
                  <div className="bm-edit-area">
                    {empty && <div className="bm-placeholder">Write your message here...</div>}
                    <div ref={editor} className="bm-content" contentEditable suppressContentEditableWarning
                      role="textbox" aria-multiline="true" aria-label="Message" onInput={() => bump((n) => n + 1)} />
                  </div>
                </div>
              </div>

              <div className="bm-info">
                <span className="bm-i">i</span>
                Use {"{first_name}"} or {"{name}"} to put each person’s name in the message.
              </div>

              <div className="bm-row2">
                <label className="bm-label">📎 Attachments</label>
                <div className="bm-attach">
                  <input ref={fileInput} type="file" multiple hidden onChange={addFiles} />
                  <button type="button" className="bm-add" onClick={() => fileInput.current.click()}>＋ Add Files</button>
                  <span className="bm-hint">Up to {MAX_FILES} files, 20 MB total</span>
                </div>
              </div>
              {files.length > 0 && (
                <ul className="bm-files">
                  {files.map((f, i) => (
                    <li key={f.name + i}>
                      <span>{f.name}</span><em>{size(f.size)}</em>
                      <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((_, j) => j !== i))}>×</button>
                    </li>
                  ))}
                  <li className="bm-total">Total {size(total)}</li>
                </ul>
              )}

              {msg.text && <div className={`bm-msg ${msg.type}`} role="alert"><span className="bm-dot">{msg.type === "ok" ? "✓" : "!"}</span>{msg.text}</div>}
              {sentTo.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <strong>Sent to ({sentTo.length}):</strong>
                  <ul style={{ margin: "6px 0 0", paddingLeft: 18, maxHeight: 180, overflowY: "auto" }}>
                    {sentTo.map((r) => <li key={r.code}>{r.name} ({r.user_type}) – {r.email}</li>)}
                  </ul>
                </div>
              )}
              {failed.length > 0 && <ul className="bm-failed">{failed.map((f) => <li key={f.code}>{f.email}: {f.error}</li>)}</ul>}

              <div className="bm-actions">
                <button type="submit" className="bm-send" disabled={sending || !recipients.length}>
                  <PlaneIcon className="bm-send-icon" />
                  {sending ? "Sending…" : `Send to ${recipients.length} ${recipients.length === 1 ? "person" : "people"}`}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </Layout>
  );
}