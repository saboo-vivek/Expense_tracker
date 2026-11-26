import React, { useState, useEffect } from "react";
import "../login/Login.css";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import EasyKhataLogo from "../common/EasyKhataLogo";
import { FaKey, FaCheckCircle, FaArrowLeft } from "react-icons/fa";

export default function ResetP() {
   const { uuid } = useParams();
   const navigate = useNavigate();
   const BASE_URL = process.env.REACT_APP_BACKEND_API;

   const [password, setPassword] = useState("");
   const [confirmPassword, setConfirmPassword] = useState("");
   const [checkingToken, setCheckingToken] = useState(true);
   const [tokenValid, setTokenValid] = useState(true);
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState("");
   const [success, setSuccess] = useState("");

   useEffect(() => {
      if (!uuid || !BASE_URL) {
         setCheckingToken(false);
         return;
      }
      let active = true;
      (async () => {
         try {
            await axios.get(`${BASE_URL}/password/verify/${uuid}`);
            if (active) setTokenValid(true);
         } catch (err) {
            if (active) {
               setTokenValid(false);
               setError(err.response?.data?.error || "This password reset link is invalid or has expired.");
            }
         } finally {
            if (active) setCheckingToken(false);
         }
      })();
      return () => {
         active = false;
      };
   }, [uuid, BASE_URL]);

   const handleSubmit = async (e) => {
      e.preventDefault();
      if (loading) return;

      if (!password || password.length < 6) {
         setError("Password must be at least 6 characters long.");
         return;
      }
      if (password !== confirmPassword) {
         setError("Passwords do not match.");
         return;
      }

      setError("");
      setLoading(true);
      try {
         const resp = await axios.post(`${BASE_URL}/password/update/${uuid}`, { password });
         setSuccess(resp.data?.message || "Your password has been updated successfully.");
         setPassword("");
         setConfirmPassword("");
         setTimeout(() => navigate("/login"), 1800);
      } catch (err) {
         setError(
            err.response?.data?.error ||
               err.response?.data?.message ||
               "Failed to update password. The link may have expired."
         );
      } finally {
         setLoading(false);
      }
   };

   return (
      <div className="vantage-login-viewport">
         <div className="vantage-login-glow-orb" />

         <div className="vantage-login-container">
            <div className="vantage-login-header">
               <div className="vantage-login-brand-badge">
                  <EasyKhataLogo variant="icon" size={20} /> EASYKHATA
               </div>
               <h1 className="vantage-login-title">Set New Password</h1>
               <p className="vantage-login-subtitle">
                  Create a strong new password for your EasyKhata account
               </p>
            </div>

            {error && (
               <div className="vantage-login-error-banner">
                  <span>{error}</span>
               </div>
            )}

            {success && (
               <div
                  style={{
                     background: "rgba(16, 185, 129, 0.12)",
                     border: "1px solid rgba(16, 185, 129, 0.4)",
                     color: "#34d399",
                     padding: "12px 14px",
                     borderRadius: "8px",
                     fontSize: "0.86rem",
                     marginBottom: "16px",
                     display: "flex",
                     alignItems: "center",
                     gap: "8px",
                     fontWeight: 600,
                  }}
               >
                  <FaCheckCircle />
                  <span>{success}</span>
               </div>
            )}

            {checkingToken ? (
               <div style={{ textAlign: "center", padding: "24px 0", color: "var(--vo-text-secondary)", fontSize: "0.9rem" }}>
                  Verifying reset link...
               </div>
            ) : !tokenValid ? (
               <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <button
                     type="button"
                     className="vantage-primary-login-btn"
                     onClick={() => navigate("/forgetpassword")}
                  >
                     Request a New Reset Link
                  </button>
                  <button
                     type="button"
                     className="vantage-secondary-signup-btn"
                     onClick={() => navigate("/login")}
                  >
                     Back to Sign In
                  </button>
               </div>
            ) : (
               <form onSubmit={handleSubmit} className="vantage-login-form">
                  <div className="vantage-input-group">
                     <span className="vantage-input-icon">
                        <FaKey />
                     </span>
                     <input
                        type="password"
                        id="passwordid"
                        name="password"
                        className="vantage-input-field"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter new password (min 6 chars)"
                        required
                        autoComplete="new-password"
                     />
                  </div>

                  <div className="vantage-input-group">
                     <span className="vantage-input-icon">
                        <FaKey />
                     </span>
                     <input
                        type="password"
                        id="confirmPasswordId"
                        name="confirmPassword"
                        className="vantage-input-field"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        required
                        autoComplete="new-password"
                     />
                  </div>

                  <button
                     type="submit"
                     className="vantage-primary-login-btn"
                     disabled={loading}
                  >
                     {loading ? "Updating Password..." : "Update Password"}
                  </button>

                  <button
                     type="button"
                     className="vantage-secondary-signup-btn"
                     onClick={() => navigate("/login")}
                     style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
                  >
                     <FaArrowLeft size={12} /> Back to Sign In
                  </button>
               </form>
            )}
         </div>
      </div>
   );
}
