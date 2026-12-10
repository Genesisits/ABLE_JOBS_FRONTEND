import React, { useState, forwardRef } from "react";
import {
  TextField,
  DialogTitle,
  IconButton,
  InputAdornment,
  Alert,
  useMediaQuery,
} from "@mui/material";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import CloseIcon from "@mui/icons-material/Close";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import UploadFileRoundedIcon from "@mui/icons-material/UploadFileRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import PublicIcon from "@mui/icons-material/Public";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import BusinessIcon from "@mui/icons-material/Business";
import LanguageIcon from "@mui/icons-material/Language";
import TranslateIcon from "@mui/icons-material/Translate";
import BuildOutlinedIcon from "@mui/icons-material/BuildOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PercentIcon from "@mui/icons-material/Percent";
import AccessibilityNewIcon from "@mui/icons-material/AccessibilityNew";
import "./forms.css";
import "./fields.css";

/* True on phones – registration dialogs go full screen there. */
export const useIsMobile = () => useMediaQuery("(max-width:600px)");

/* Small leading icons for the fields: <RegField icon={I.email} … /> */
export const I = {
  person: <PersonOutlineIcon fontSize="small" />,
  email: <MailOutlineIcon fontSize="small" />,
  phone: <PhoneIphoneIcon fontSize="small" />,
  lock: <LockOutlinedIcon fontSize="small" />,
  place: <PlaceOutlinedIcon fontSize="small" />,
  country: <PublicIcon fontSize="small" />,
  school: <SchoolOutlinedIcon fontSize="small" />,
  work: <WorkOutlineIcon fontSize="small" />,
  company: <BusinessIcon fontSize="small" />,
  web: <LanguageIcon fontSize="small" />,
  language: <TranslateIcon fontSize="small" />,
  skills: <BuildOutlinedIcon fontSize="small" />,
  badge: <BadgeOutlinedIcon fontSize="small" />,
  time: <AccessTimeIcon fontSize="small" />,
  percent: <PercentIcon fontSize="small" />,
  access: <AccessibilityNewIcon fontSize="small" />,
};

/* Dialog title bar with a close (X) button in the top-right corner. */
export function RegDialogTitle({ children, onClose }) {
  return (
    <DialogTitle className="reg-title">
      <span className="reg-title-text">{children}</span>
      <IconButton
        aria-label="Close registration form"
        className="reg-close"
        onClick={onClose}
        size="small"
      >
        <CloseIcon />
      </IconButton>
    </DialogTitle>
  );
}

/*
 * Inline error banner for problems that are not about one field
 * (server unreachable, 500 …).  Sits at the top of the form – no pop-up.
 */
export function FormAlert({ children, onClose }) {
  if (!children) return null;
  return (
    <Alert severity="error" role="alert" className="reg-form-alert" onClose={onClose}>
      {children}
    </Alert>
  );
}

/*
 * Text field.  The caption in `hint` is shown BELOW the input.
 * When there is a validation error, the error replaces it (red, in the field).
 * `icon` puts a small icon at the start of the field.
 */
export function RegField({ hint, error, icon, InputProps, ...props }) {
  const start =
    icon && !props.multiline
      ? { startAdornment: <InputAdornment position="start" className="reg-icon">{icon}</InputAdornment> }
      : {};
  return (
    <TextField
      fullWidth
      className="custom-input reg-field"
      error={!!error}
      helperText={error || undefined}
      FormHelperTextProps={{
        className: error ? "reg-hint reg-hint-error" : "reg-hint",
        role: error ? "alert" : undefined,
      }}
      InputProps={{ ...start, ...InputProps }}
      {...props}
    />
  );
}

/* Drop-down (MUI select) with its label below. */
export function RegSelect({ hint, error, children, ...props }) {
  return (
    <RegField select hint={hint} error={error} {...props}>
      {children}
    </RegField>
  );
}

/* Password field with show / hide toggle that stays inside the input. */
export function RegPassword({ hint, error, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <RegField
      hint={hint}
      error={error}
      icon={I.lock}
      type={show ? "text" : "password"}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              aria-label={show ? "Hide password" : "Show password"}
              onClick={() => setShow((s) => !s)}
              onMouseDown={(e) => e.preventDefault()}
              edge="end"
              size="small"
            >
              {show ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
        ),
      }}
      {...props}
    />
  );
}

/*
 * File upload tile.
 *   value    – the chosen File (or null)
 *   onChange – called with the File (or null)
 */
export function RegFile({ label, hint, error, value, onChange, accept, required }) {
  const [drag, setDrag] = useState(false);
  const pick = (f) => onChange && onChange(f || null);
  return (
    <div className={`reg-file-field${error ? " has-error" : ""}${value ? " has-file" : ""}`}>
      <label
        className={`reg-file-tile${drag ? " is-drag" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          pick(e.dataTransfer.files && e.dataTransfer.files[0]);
        }}
      >
        <input
          type="file"
          className="reg-file-input"
          accept={accept}
          aria-label={label}
          aria-invalid={!!error}
          onChange={(e) => pick(e.target.files && e.target.files[0])}
        />
        <span className="reg-file-icon" aria-hidden="true">
          {value ? <CheckCircleRoundedIcon /> : <UploadFileRoundedIcon />}
        </span>
        <span className="reg-file-text">
          <span className="reg-file-label">
            {label}
            {required ? <span className="reg-req"> *</span> : null}
          </span>
          <span className="reg-file-name">{value ? value.name : "Drop a file here or browse"}</span>
        </span>
        <span className="reg-file-btn">{value ? "Change" : "Browse"}</span>
      </label>
      <Hint error={!!error}>{error}</Hint>
    </div>
  );
}

/* Small caption below a custom control. Errors are announced to screen readers. */
export function Hint({ children, error }) {
  if (!children) return null;
  return (
    <div className={error ? "reg-hint reg-hint-error" : "reg-hint"} role={error ? "alert" : undefined}>
      {children}
    </div>
  );
}

/* Radio "cards", e.g. Fresher / Experienced. options = [{ value, label, desc }] */
export function RegChoice({ name, options, value, onChange, error, label }) {
  return (
    <div className="reg-choice-field">
      <div className="reg-choice-row" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <label key={o.value} className={`reg-choice${value === o.value ? " is-on" : ""}`}>
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            <span className="reg-choice-dot" aria-hidden="true" />
            <span className="reg-choice-text">
              <strong>{o.label}</strong>
              {o.desc ? <small>{o.desc}</small> : null}
            </span>
          </label>
        ))}
      </div>
      <Hint error={!!error}>{error}</Hint>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  Date field with a new calendar.
 *  <RegDate label="Start date" value={date|null} onChange={(date) => …}
 *           maxDate={new Date()} error={…} hint="…" />
 * ------------------------------------------------------------------ */
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DateInput = forwardRef(function DateInput(
  { label, hint, error, required, value, onClick, onChange, onFocus, onBlur, onKeyDown, disabled, id },
  ref
) {
  return (
    <RegField
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
      disabled={disabled}
      value={value || ""}
      onClick={onClick}
      onChange={onChange}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      inputRef={ref}
      autoComplete="off"
      inputProps={{ readOnly: true, style: { cursor: "pointer" } }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start" className="reg-icon">
            <CalendarMonthOutlinedIcon fontSize="small" />
          </InputAdornment>
        ),
      }}
    />
  );
});

/* <a> based nav controls: no href, so handle click + keyboard ourselves */
const navClick = (e, fn, disabled) => {
  e.preventDefault();
  if (!disabled) fn();
};
const navKey = (e, fn, disabled) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    if (!disabled) fn();
  }
};

function CalendarHeader({ date, changeYear, changeMonth, decreaseMonth, increaseMonth, prevMonthButtonDisabled, nextMonthButtonDisabled, minDate, maxDate, minYear, maxYear }) {
  const viewYear = date.getFullYear();
  const lo = Math.min(minYear, viewYear);
  const hi = Math.max(maxYear, viewYear);
  const years = [];
  for (let y = hi; y >= lo; y--) years.push(y);

  /* a month is selectable only if part of it lies inside [minDate, maxDate] */
  const monthDisabled = (m) => {
    const first = new Date(viewYear, m, 1);
    const last = new Date(viewYear, m + 1, 0, 23, 59, 59);
    return (!!minDate && last < minDate) || (!!maxDate && first > maxDate);
  };
  /* a year is selectable only if it overlaps [minDate, maxDate] */
  const yearDisabled = (y) =>
    (!!minDate && y < minDate.getFullYear()) || (!!maxDate && y > maxDate.getFullYear());

  return (
    <div className="reg-cal-head">
      <a
        role="button"
        tabIndex={prevMonthButtonDisabled ? -1 : 0}
        className={`reg-cal-nav${prevMonthButtonDisabled ? " is-disabled" : ""}`}
        aria-label="Previous month"
        aria-disabled={!!prevMonthButtonDisabled}
        onClick={(e) => navClick(e, decreaseMonth, prevMonthButtonDisabled)}
        onKeyDown={(e) => navKey(e, decreaseMonth, prevMonthButtonDisabled)}
      >
        <ChevronLeftRoundedIcon />
      </a>
      <div className="reg-cal-selects">
        <select aria-label="Month" value={date.getMonth()} onChange={(e) => changeMonth(+e.target.value)}>
          {MONTHS.map((m, i) => (
            <option key={m} value={i} disabled={monthDisabled(i)}>{m}</option>
          ))}
        </select>
        <select aria-label="Year" value={viewYear} onChange={(e) => changeYear(+e.target.value)}>
          {years.map((y) => (
            <option key={y} value={y} disabled={yearDisabled(y)}>{y}</option>
          ))}
        </select>
      </div>
      <a
        role="button"
        tabIndex={nextMonthButtonDisabled ? -1 : 0}
        className={`reg-cal-nav${nextMonthButtonDisabled ? " is-disabled" : ""}`}
        aria-label="Next month"
        aria-disabled={!!nextMonthButtonDisabled}
        onClick={(e) => navClick(e, increaseMonth, nextMonthButtonDisabled)}
        onKeyDown={(e) => navKey(e, increaseMonth, nextMonthButtonDisabled)}
      >
        <ChevronRightRoundedIcon />
      </a>
    </div>
  );
}

export function RegDate({ label, hint, error, required, value, onChange, minDate, maxDate, disabled, openToDate }) {
  const isMobile = useIsMobile();
  const thisYear = new Date().getFullYear();
  const minYear = minDate ? minDate.getFullYear() : thisYear - 70;
  const maxYear = maxDate ? maxDate.getFullYear() : thisYear + 10;
  const now = new Date();
  const todayAllowed = (!minDate || minDate <= now) && (!maxDate || maxDate >= now);
  return (
    <div className="reg-date-field">
      <DatePicker
        selected={value || null}
        onChange={(d) => onChange(d || null)}
        minDate={minDate}
        maxDate={maxDate}
        openToDate={value || openToDate || (maxDate && maxDate < new Date() ? maxDate : undefined)}
        disabled={disabled}
        dateFormat="dd MMM yyyy"
        showPopperArrow={false}
        todayButton={todayAllowed ? "Today" : undefined}
        withPortal={isMobile}
        popperPlacement="bottom-start"
        popperProps={{ strategy: "fixed" }}
        wrapperClassName="reg-date-wrap"
        calendarClassName="reg-cal"
        popperClassName="reg-cal-popper"
        renderCustomHeader={(p) => <CalendarHeader {...p} minDate={minDate} maxDate={maxDate} minYear={minYear} maxYear={maxYear} />}
        customInput={<DateInput label={label} hint={hint} error={error} required={required} />}
      />
    </div>
  );
}