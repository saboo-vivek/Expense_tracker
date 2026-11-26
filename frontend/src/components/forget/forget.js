import React, { useState } from "react";
import "../login/Login.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import EasyKhataLogo from "../common/EasyKhataLogo";
import { FaEnvelope, FaArrowLeft, FaCheckCircle, FaExternalLinkAlt } from "react-icons/fa";

export default function Forget() {
   const [email, setEmail] = useState("");
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState("");
   const [successInfo, setSuccessInfo] = useState(null);

   const navigate = useNavigate();
   const BASE_URL = process.env.REACT_APP_BACKEND_API;

   const handleSubmit = async (e) => {
      e.preventDefault();
      if (loading) return;

      const trimmedEmail = email.trim().toLowerCase();
      if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
         setError("Please enter a valid email address.");
         return;
      }

      setError("");
      setSuccessInfo(null);
      setLoading(true);

      try {
         const res = await axios.post(`${BASE_URL}/password/forgotpassword`, {
            email: trimmedEmail,
         });
         setSuccessInfo({
            message: res.data?.message || "Password reset instructions are ready.",
            resetPath: res.data?.resetPath || "",
            emailSent: !!res.data?.emailSent,
         });
         setEmail("");
      } catch (err) {
         const msg =
            err.response?.data?.error ||
            err.response?.data?.message ||
            "Unable to process password reset request.";
         setError(msg);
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
               <h1 className="vantage-login-title">Forgot Password</h1>
               <p className="vantage-login-subtitle">
                  Enter your registered email address to generate a secure password reset link
               </p>
            </div>

            {error && (
               <div className="vantage-login-error-banner" data-testid="forgot-error-banner">
                  <span>{error}</span>
               </div>
            )}

            {successInfo && (
               <div
                  data-testid="forgot-success-banner"
                  style={{
                     background: "rgba(16, 185, 129, 0.12)",
                     border: "1px solid rgba(16, 185, 129, 0.4)",
                     color: "#34d399",
                     padding: "12px 14px",
                     borderRadius: "8px",
                     fontSize: "0.86rem",
                     marginBottom: "16px",
                     display: "flex",
                     flexDirection: "column",
                     gap: "10px",
                  }}
               >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 600 }}>
                     <FaCheckCircle />
                     <span>{successInfo.message}</span>
                  </div>
                  {successInfo.resetPath && (
                     <button
                        type="button"
                        onClick={() => navigate(successInfo.resetPath)}
                        className="vantage-primary-login-btn"
                        style={{ padding: "8px 12px", fontSize: "0.85rem", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
                     >
                        <span>Continue to Reset Password</span>
                        <FaExternalLinkAlt size={12} />
                     </button>
                  )}
               </div>
            )}

            <form onSubmit={handleSubmit} className="vantage-login-form">
               <div className="vantage-input-group">
                  <span className="vantage-input-icon">
                     <FaEnvelope />
                  </span>
                  <input
                     type="email"
                     id="emailId"
                     name="email"
                     className="vantage-input-field"
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     placeholder="Enter your registered email"
                     required
                     autoComplete="email"
                  />
               </div>

               <button
                  type="submit"
                  className="vantage-primary-login-btn"
                  disabled={loading}
               >
                  {loading ? "Generating Reset Link..." : "Send Reset Link"}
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
         </div>
      </div>
   );
}
