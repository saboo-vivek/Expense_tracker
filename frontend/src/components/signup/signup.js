import React, { useState } from "react";
import "../login/Login.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import EasyKhataLogo from "../common/EasyKhataLogo";
import { FaUser, FaEnvelope, FaKey } from "react-icons/fa";

export default function Signup() {
   const [name, setName] = useState("");
   const [email, setEmail] = useState("");
   const [password, setPassword] = useState("");
   const [error, setError] = useState("");
   const [loading, setLoading] = useState(false);

   const navigate = useNavigate();
   const BASE_URL = process.env.REACT_APP_BACKEND_API;

   const handleSignUp = async (e) => {
      e.preventDefault();
      if (!name.trim() || !email.trim() || !password) {
         setError("Please fill in your name, email, and password.");
         return;
      }

      setError("");
      setLoading(true);
      try {
         await axios.post(`${BASE_URL}/signup`, {
            name: name.trim(),
            email: email.trim(),
            password,
         });

         setName("");
         setEmail("");
         setPassword("");
         navigate("/login");
      } catch (err) {
         const msg =
            err.response?.data?.error ||
            err.response?.data?.message ||
            "An unexpected error occurred. Please try again later.";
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
               <h1 className="vantage-login-title">Create Account</h1>
               <p className="vantage-login-subtitle">
                  Initialize your personal & business expense ledger
               </p>
            </div>

            {error && (
               <div className="vantage-login-error-banner">
                  <span>{error}</span>
               </div>
            )}

            <form onSubmit={handleSignUp} className="vantage-login-form">
               <div className="vantage-input-group">
                  <span className="vantage-input-icon">
                     <FaUser />
                  </span>
                  <input
                     type="text"
                     className="vantage-input-field"
                     value={name}
                     onChange={(e) => setName(e.target.value)}
                     placeholder="Enter full name"
                     required
                     autoComplete="name"
                  />
               </div>

               <div className="vantage-input-group">
                  <span className="vantage-input-icon">
                     <FaEnvelope />
                  </span>
                  <input
                     type="email"
                     className="vantage-input-field"
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     placeholder="Enter email address"
                     required
                     autoComplete="email"
                  />
               </div>

               <div className="vantage-input-group">
                  <span className="vantage-input-icon">
                     <FaKey />
                  </span>
                  <input
                     type="password"
                     className="vantage-input-field"
                     id="password"
                     name="password"
                     value={password}
                     onChange={(e) => setPassword(e.target.value)}
                     placeholder="Create password"
                     required
                     autoComplete="new-password"
                  />
               </div>

               <button
                  type="submit"
                  className="vantage-primary-login-btn"
                  disabled={loading}
               >
                  {loading ? "Creating Account..." : "Sign Up to EasyKhata"}
               </button>

               <div className="vantage-signup-divider">
                  <span>or</span>
               </div>

               <button
                  type="button"
                  className="vantage-secondary-signup-btn"
                  onClick={() => navigate("/login")}
               >
                  Already Have an Account? Sign In
               </button>
            </form>
         </div>
      </div>
   );
}
