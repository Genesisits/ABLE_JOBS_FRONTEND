import React, { useState } from "react";
import "./login.css";
import mail from "../images/artboard2.jpeg";
import { Link, useNavigate } from "react-router-dom";
import { LOGIN } from "../endpoints";
import axios from "axios";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import CircularProgress from "@mui/material/CircularProgress";
import { notify } from "../components/notify/Notify";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [unauthorized, setUnauthorized] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const validateUsername = (username) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(username);
  };

  const handleUname = (e) => {
    setUsername(e.target.value);
    setErrorMessage("");
    setFieldErrors((prev) => ({ ...prev, username: "" }));
  };

  const handlePassword = (e) => {
    setPassword(e.target.value);
    setErrorMessage("");
    setFieldErrors((prev) => ({ ...prev, password: "" }));
  };

  const handleSubmit = () => {
    setLoading(true);
    const nextErrors = {};
    if (!username.trim()) nextErrors.username = "Email is required.";
    else if (!validateUsername(username.trim())) nextErrors.username = "Enter a valid email address.";
    if (!password) nextErrors.password = "Password is required.";
    if (Object.keys(nextErrors).length) {
      setFieldErrors(nextErrors);
      setLoading(false);
      return;
    }
    setFieldErrors({});
    {
      const payload = { email: username.trim(), password };

      axios
        .post(`${LOGIN}`, payload)
        .catch((err) => {
          // A copied password often carries a stray space at either end: try it trimmed once.
          if (err.response && err.response.status === 401 && password !== password.trim()) {
            return axios.post(`${LOGIN}`, { ...payload, password: password.trim() });
          }
          throw err;
        })
        .then((response) => {
          const { user_role, resume } = response.data.user;
          let resumeMissing = false;
          localStorage.removeItem("is_employee");
          localStorage.removeItem("is_employer");
          localStorage.removeItem("is_admin");
          localStorage.removeItem("is_trainer");
          localStorage.removeItem("is_volunteer");
          localStorage.setItem("access_token", response.data.access);
          localStorage.setItem("refresh_token", response.data.refresh);
          localStorage.setItem("isLoggedIn", true);
          if (user_role === "Employer") {
            localStorage.setItem("is_employer", "true");
            navigate("/jobs");
          } else if (user_role === "Employee") {
            localStorage.setItem("is_employee", "true");
            navigate("/findajob", { state: { fromLogin: true } });
            if (!resume || resume.trim() === "") {
              resumeMissing = true;
              // Reload only after the person has read and closed the pop-up.
              setTimeout(() => {
                notify.warning(
                  "Your resume is missing. Please upload your resume to proceed.",
                  {
                    title: "Resume missing",
                    onClose: () => window.location.reload(),
                  }
                );
              }, 400);
            }
          } else if (user_role === "Trainer") {
            localStorage.setItem("is_trainer", "true");
            navigate("/trainerdashboard");
          } else if (user_role === "Volunteer") {
            localStorage.setItem("is_volunteer", "true");
            navigate("/");
          } else if (user_role === "Admin") {
            localStorage.setItem("is_admin", "true");
            navigate("/dashboard");
          } else {
            console.warn("Unknown job role:", user_role);
            setLoading(false);
            setErrorMessage("Invalid user role");
          }
          if (!resumeMissing) {
            setTimeout(() => {
              window.location.reload();
            }, 500);
          }
        })
        .catch((error) => {
          setLoading(false);

          const status = error.response && error.response.status;
          const data = (error.response && error.response.data) || {};
          if (status === 401) {
            // wrong email / password: say it under the password box
            setUnauthorized(true);
            setFieldErrors({ password: "Incorrect email or password." });
          } else if (status === 403) {
            // e.g. account not active / not verified yet
            setErrorMessage(data.detail || data.error || "You are not allowed to log in.");
          } else if (!error.response) {
            setErrorMessage("Cannot reach the server. Please check your internet connection and try again.");
          } else {
            setErrorMessage(data.detail || data.error || "Something went wrong. Please try again.");
          }
        });
    }
  };

  return (
    <div className="container-login">
      {loading && (
        <div className="full-page-spinner">
          <CircularProgress color="primary" size={50} />
        </div>
      )}

      <div className="container1">
        <div className="flex-item-login">
          <h3 style={{ color: "blue" }}>Able Jobs</h3>
          <input
            type="text"
            placeholder="User Email"
            value={username}
            onChange={handleUname}
            aria-invalid={!!fieldErrors.username}
          />
          {fieldErrors.username && <small className="form-field-error">{fieldErrors.username}</small>}
          <div className="password-container">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={handlePassword}
              className="password-input"
              aria-invalid={!!fieldErrors.password}
            />
            <span
              className="eye-icon"
              onClick={togglePasswordVisibility}
              role="button"
              tabIndex={0}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
          {fieldErrors.password && <small className="form-field-error">{fieldErrors.password}</small>}
          {errorMessage && <small className="form-field-error" role="alert">{errorMessage}</small>}
          <div className="login-actions">
            <button type="button" onClick={handleSubmit} disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
            <div className="links-container">
              <p className="link-item">
                <Link to="/register">Register |</Link>
              </p>
              <p className="link-item">
                <Link to="/forgetpassword">Forgot password?</Link>
              </p>
            </div>
          </div>
        </div>
        <div className="flex-item-login">
          <img src={mail} alt="Mail" className="imageDetails" />
        </div>
      </div>
    </div>
  );
}

export default Login;