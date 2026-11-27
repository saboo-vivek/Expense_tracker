import "./Login.css";
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, NavLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginSuccess, loginFailure, loadingApi } from "../reduxComp/actions";
import { useExpenseContext } from "../reduxComp/ExpenseContext";
import Spinner from "../spinner/Spinner";
import EasyKhataLogo from "../common/EasyKhataLogo";
import GitHubMascot from "../common/GitHubMascot";
import { FaBolt, FaKey, FaEnvelope } from "react-icons/fa";

export default function Login() {
   const dispatch = useDispatch();
   const { loading } = useSelector((state) => state.auth);
   const { refreshMembership } = useExpenseContext() || {};
   const [email, setEmail] = useState("");
   const [password, setPassword] = useState("");
   const [errorMessage, setErrorMessage] = useState("");
   const navigate = useNavigate();

   const BASE_URL = process.env.REACT_APP_BACKEND_API;

   async function performLogin(targetEmail, targetPassword) {
      const emailToUse = targetEmail || email;
      const passToUse = targetPassword || password;

      if (!emailToUse || !passToUse) {
         setErrorMessage("Please enter both email and password.");
         return;
      }

      setErrorMessage("");
      try {
         dispatch(loadingApi());
         const response = await axios.post(`${BASE_URL}/login`, {
            email: emailToUse,
            password: passToUse,
         });

         const { token } = response.data;
         sessionStorage.setItem("token", token);
         localStorage.removeItem("vantage_overall_budget");
         localStorage.removeItem("vantage_category_budgets");
         dispatch(loginSuccess(token));
         if (refreshMembership) {
            await refreshMembership();
         }
         navigate("/home");
      } catch (error) {
         const errorText =
            error.response?.data?.error ||
            error.response?.data?.message ||
            "Authentication failed. Please verify your credentials.";
         setErrorMessage(errorText);
         dispatch(loginFailure(error.response?.data || {}));
      }
   }

   function handleLoginSubmit(e) {
      e.preventDefault();
      performLogin();
   }

   function handleQuickGuest(guestNumber) {
      const guestCreds =
         guestNumber === 1
            ? { email: "guest1@vantage.local", pass: "guest123" }
            : { email: "guest2@vantage.local", pass: "guest123" };

      setEmail(guestCreds.email);
      setPassword(guestCreds.pass);
      performLogin(guestCreds.email, guestCreds.pass);
   }

   return (
      <div className="vantage-login-viewport">
         <div className="vantage-login-glow-orb" />
         <GitHubMascot />

         <div className="vantage-login-container">
            {/* Header / Brand */}
            <div className="vantage-login-header">
               <div className="vantage-login-brand-badge">
                  <EasyKhataLogo variant="icon" size={20} /> EASYKHATA
               </div>
               <h1 className="vantage-login-title">Access Terminal</h1>
               <p className="vantage-login-subtitle">
                  Sign in to your financial management command center
               </p>
            </div>

            {/* Error Banner */}
            {errorMessage && (
               <div className="vantage-login-error-banner">
                  <span>{errorMessage}</span>
               </div>
            )}

            {/* Quick Guest Logins (Exactly 2 options) */}
            <div className="vantage-quick-guests-section">
               <span className="vantage-quick-label">
                  <FaBolt className="vantage-bolt-icon" /> Quick Demo Access:
               </span>
               <div className="vantage-quick-buttons-row">
                  <button
                     type="button"
                     className="vantage-guest-btn"
                     onClick={() => handleQuickGuest(1)}
                     disabled={loading}
                  >
                     <span className="vantage-guest-tag">01</span> Guest 1
                  </button>
                  <button
                     type="button"
                     className="vantage-guest-btn"
                     onClick={() => handleQuickGuest(2)}
                     disabled={loading}
                  >
                     <span className="vantage-guest-tag">02</span> Guest 2
                  </button>
               </div>
            </div>

            {/* Main Form */}
            {loading ? (
               <div className="vantage-login-loading">
                  <Spinner />
                  <span className="vantage-loading-text">Authenticating session...</span>
               </div>
            ) : (
               <form onSubmit={handleLoginSubmit} className="vantage-login-form">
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
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        required
                        autoComplete="current-password"
                     />
                  </div>

                  <div className="vantage-form-meta-row">
                     <NavLink to="/forgetpassword" className="vantage-link-subtle">
                        Forgot Password?
                     </NavLink>
                  </div>

                  <button type="submit" className="vantage-primary-login-btn">
                     Sign In to EasyKhata
                  </button>

                  <div className="vantage-signup-divider">
                     <span>or</span>
                  </div>

                  <button
                     type="button"
                     className="vantage-secondary-signup-btn"
                     onClick={() => navigate("/signup")}
                  >
                     Create a New Account
                  </button>
               </form>
            )}
         </div>
      </div>
   );
}
