import axios from "axios";
import { ADMIN_VIEW_AS } from "../../endpoints";

/*
  Lets an admin open an employer's / employee's own dashboard.
  - the admin's session is saved, then replaced by a short-lived token for that person
  - every existing dashboard page then works unchanged (it just sees that person)
  - "Back to admin" (shown in the banner) restores the admin session
*/
const SESSION_KEYS = [
  "access_token", "refresh_token", "isLoggedIn",
  "is_employee", "is_employer", "is_admin", "is_trainer", "is_volunteer",
];
const BACKUP = "admin_session_backup";
const NAME = "view_as_name";
const RETURN = "view_as_return";

export const viewingAsName = () => (localStorage.getItem(BACKUP) ? localStorage.getItem(NAME) : null);

// Tokens/flags that belong to an "open as" session - cleared on logout too
export const VIEW_AS_KEYS = [BACKUP, NAME, RETURN];

const HOME = { employer: "/jobs", employee: "/findajob", trainer: "/trainerdashboard", volunteer: "/volunteerdashboard" };

export async function openDashboardAs({ userType, code, returnTo }) {
  // if the admin is already inside someone's dashboard, use the saved admin token
  const saved = localStorage.getItem(BACKUP);
  const adminToken = saved ? JSON.parse(saved).access_token : localStorage.getItem("access_token");

  const { data } = await axios.post(
    ADMIN_VIEW_AS,
    { user_type: userType, code },
    { headers: { Authorization: `Bearer ${adminToken}` } }
  );

  if (!saved) {
    const backup = {};
    SESSION_KEYS.forEach((k) => { backup[k] = localStorage.getItem(k); });
    localStorage.setItem(BACKUP, JSON.stringify(backup));
  }

  SESSION_KEYS.forEach((k) => localStorage.removeItem(k));
  localStorage.setItem("access_token", data.access);
  localStorage.setItem("isLoggedIn", true);
  localStorage.setItem(`is_${userType}`, "true");
  localStorage.setItem(NAME, data.name || userType);
  if (!saved) localStorage.setItem(RETURN, returnTo || window.location.pathname);

  // full load so every page starts fresh as that person
  window.location.assign(HOME[userType]);
}

export function backToAdmin(returnTo) {
  const saved = localStorage.getItem(BACKUP);
  returnTo = returnTo || localStorage.getItem(RETURN) || "/employers";
  SESSION_KEYS.forEach((k) => localStorage.removeItem(k));
  if (saved) {
    const backup = JSON.parse(saved);
    SESSION_KEYS.forEach((k) => { if (backup[k] !== null && backup[k] !== undefined) localStorage.setItem(k, backup[k]); });
  }
  VIEW_AS_KEYS.forEach((k) => localStorage.removeItem(k));
  window.location.assign(returnTo);
}


// Admin "view as" is read-only: block every request that would change data.
// Installed once; does nothing unless an admin is viewing someone's dashboard.
let installed = false;
export function installViewOnlyGuard() {
  if (installed) return;
  installed = true;
  axios.interceptors.request.use((config) => {
    const method = (config.method || "get").toLowerCase();
    if (viewingAsName() && !["get", "head", "options"].includes(method)
        && !String(config.url || "").includes("admin_view_as")) {
      window.alert("Admin view is read-only. Changes are not allowed.");
      return Promise.reject(new axios.Cancel("Admin view is read-only"));
    }
    return config;
  });
}
