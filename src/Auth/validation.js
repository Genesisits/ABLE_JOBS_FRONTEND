import { useState } from "react";

/* Input sanitizers – block invalid characters while typing. */
export const clean = {
  name: (v) => v.replace(/[^\p{L}\s.'-]/gu, "").replace(/^\s+/, "").slice(0, 50), // no digits
  list: (v) => v.replace(/[^\p{L}\s,]/gu, "").replace(/^[\s,]+/, ""),             // "English, Hindi"
  digits: (v) => v.replace(/\D/g, "").slice(0, 10),                               // phone
  years: (v) => v.replace(/[^\d.]/g, "").slice(0, 4),
  hours: (v) => v.replace(/\D/g, "").slice(0, 3),
  percent: (v) => {                                                              // 0-100, one dot, 2 decimals
    let x = v.replace(/[^\d.]/g, "");
    const i = x.indexOf(".");
    if (i !== -1) x = x.slice(0, i + 1) + x.slice(i + 1).replace(/\./g, "").slice(0, 2);
    return x.slice(0, 6);
  },
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /^(https?:\/\/)?([\w-]+\.)+[\w]{2,}(\/\S*)?$/i;

/* Validators – return an error string, or undefined when valid. */
export const V = {
  req: (v, label) => (!String(v ?? "").trim() ? `${label} is required.` : undefined),
  name: (v, label) =>
    !String(v ?? "").trim()
      ? `${label} is required.`
      : !/^\p{L}[\p{L}\s.'-]*$/u.test(v.trim())
      ? `${label} can contain letters only (no numbers).`
      : undefined,
  email: (v, label = "Email") =>
    !String(v ?? "").trim()
      ? `${label} is required.`
      : !EMAIL.test(v.trim())
      ? `Enter a valid ${label.toLowerCase()} (name@example.com).`
      : undefined,
  mobile: (v, label = "Mobile number") =>
    !v ? `${label} is required.` : !/^[6-9]\d{9}$/.test(v) ? `Enter a valid 10-digit ${label.toLowerCase()}.` : undefined,
  password: (v) =>
    !v ? "Password is required." : v.length < 6 ? "Password must be at least 6 characters." : undefined,
  // required = false -> may be left empty, but if something is typed it must be a valid link
  url: (v, label, required = true) =>
    !String(v ?? "").trim()
      ? required ? `${label} is required.` : undefined
      : !URL_RE.test(v.trim()) ? `Enter a valid ${label.toLowerCase()}.` : undefined,
  num: (v, label, min, max) =>
    v === "" || v == null
      ? `${label} is required.`
      : isNaN(+v) || +v < min || +v > max
      ? `${label} must be between ${min} and ${max}.`
      : undefined,
  file: (f, label) => (!f ? `Please upload ${label}.` : undefined),
  percent: (v, label = "Percentage", required = true) =>
    v === "" || v == null
      ? required ? `${label} is required.` : undefined
      : isNaN(+v) || +v < 0 || +v > 100
      ? `${label} must be between 0 and 100.`
      : undefined,
  date: (d, label) => (!d ? `${label} is required.` : undefined),
  min: (v, label, n) =>
    !String(v ?? "").trim() ? `${label} is required.` : v.trim().length < n ? `${label} must be at least ${n} characters.` : undefined,
};

/*
 * Field-error state for a form. `getErrors` returns { key: message }.
 *  chg(setter,key,fmt) – onChange: sanitize, set value, clear that error
 *  blur(key)           – onBlur: validate just that field
 *  submit()            – validate all, show errors, true when form is valid
 */
export function useFieldErrors(getErrors) {
  const [errors, setErrors] = useState({});
  const all = () => Object.fromEntries(Object.entries(getErrors()).filter(([, m]) => m));
  const clr = (k) => setErrors((p) => (p[k] ? { ...p, [k]: undefined } : p));
  const chg = (setter, key, fmt = (v) => v) => (e) => { setter(fmt(e.target.value)); clr(key); };
  const blur = (k) => setErrors((p) => ({ ...p, [k]: all()[k] }));
  const submit = () => {
    const e = all();
    setErrors(e);
    if (Object.keys(e).length) focusFirstError();
    return Object.keys(e).length === 0;
  };
  return { errors, setErrors, clr, chg, blur, submit };
}

/* Local calendar date -> "YYYY-MM-DD" (toISOString() shifts the day back in IST). */
export const toISODate = (d) => {
  if (!d) return "";
  const x = d instanceof Date ? d : new Date(d);
  if (isNaN(x)) return "";
  const m = String(x.getMonth() + 1).padStart(2, "0");
  const day = String(x.getDate()).padStart(2, "0");
  return `${x.getFullYear()}-${m}-${day}`;
};

/* Scroll to (and focus) the first field that has an error. */
export const focusFirstError = () => {
  setTimeout(() => {
    const hint = document.querySelector(".MuiDialog-paper .reg-hint-error");
    if (!hint) return;
    const box = hint.closest(".reg-field, .reg-date-field, .reg-file-field, .reg-choice-field") || hint;
    box.scrollIntoView({ block: "center", behavior: "smooth" });
    const f = box.querySelector("input:not([type=hidden]):not([disabled]), textarea, [role=combobox], button");
    if (f && f.focus) f.focus({ preventScroll: true });
  }, 60);
};

/*
 * Turn a failed axios call into messages that belong on the form.
 *   fieldMap  – { serverKey: formKey }  or  (serverKey) => formKey | undefined
 * Returns { fields: { formKey: message }, general: string | null }.
 * `general` is for things that are not about one field (server down, 500 ...)
 * and is shown inline at the top of the form - never in a pop-up.
 */
export function parseServerError(error, fieldMap = {}, fallbackKey) {
  const lookup = (k) => (typeof fieldMap === "function" ? fieldMap(k) : fieldMap[k]);
  const out = { fields: {}, general: null };
  const res = error && error.response;
  if (!res) {
    out.general = "Cannot reach the server. Please check your internet connection and try again.";
    return out;
  }
  const text = (v) =>
    Array.isArray(v) ? v.map(text).join(" ") : typeof v === "object" && v ? Object.values(v).map(text).join(" ") : String(v);

  const walk = (key, val) => {
    if (val == null || val === "") return;
    if (Array.isArray(val) && val.some((x) => x && typeof x === "object")) {
      val.forEach((item, i) => item && typeof item === "object" && Object.entries(item).forEach(([k, v]) => walk(`${key}.${i}.${k}`, v)));
      return;
    }
    const msg = text(val).trim();
    if (!msg) return;
    const fk = lookup(key);
    if (fk) out.fields[fk] = out.fields[fk] ? `${out.fields[fk]} ${msg}` : msg;
    else if (["non_field_errors", "detail", "error", "errors", "message", "msg"].includes(key)) {
      out.general = out.general ? `${out.general} ${msg}` : msg;
    } else {
      const nice = key.replace(/[._]/g, " ");
      out.general = out.general ? `${out.general} ${nice}: ${msg}` : `${nice}: ${msg}`;
    }
  };

  const data = res.data;
  if (data && typeof data === "object" && !Array.isArray(data)) Object.entries(data).forEach(([k, v]) => walk(k, v));
  else if (typeof data === "string" && data.length < 300 && !/<html/i.test(data)) out.general = data;

  // A bare "email ..." sentence from the server belongs under the email field.
  const emailKey = lookup("email");
  if (out.general && emailKey && /e-?mail/i.test(out.general) && !out.fields[emailKey]) {
    out.fields[emailKey] = out.general;
    out.general = null;
  }

  if (Object.keys(out.fields).length === 0 && !out.general) {
    out.general =
      res.status === 400 ? "Some of the details were not accepted. Please review the form and try again."
      : res.status === 401 ? "You are not authorised to do this. Please log in and try again."
      : res.status === 404 ? "The registration service could not be found. Please try again later."
      : res.status >= 500 ? "The server ran into a problem. Please try again in a moment."
      : `Something went wrong (code ${res.status}). Please try again.`;
  }
  // Never a banner/pop-up: a non-field error is shown on the fallback input.
  if (out.general && fallbackKey) {
    out.fields[fallbackKey] = out.fields[fallbackKey] ? `${out.fields[fallbackKey]} ${out.general}` : out.general;
    out.general = null;
  }
  return out;
}