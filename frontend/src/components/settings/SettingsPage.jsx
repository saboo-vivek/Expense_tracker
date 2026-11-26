import React, { useState, useEffect } from "react";
import axios from "axios";
import { useExpenseContext } from "../reduxComp/ExpenseContext";
import { useDispatch } from "react-redux";
import { logout } from "../reduxComp/actions";
import { useNavigate } from "react-router-dom";
import {
  FiLogOut,
  FiKey,
  FiAward,
  FiShield,
  FiBarChart2,
  FiTrendingUp,
  FiSliders,
  FiMail,
  FiSend,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import ProBadge from "../common/ProBadge";

const SUPPORT_CATEGORIES = [
  "General Enquiry",
  "Technical Issue",
  "Payment Issue",
  "Account Issue",
  "Feature Request",
  "Other",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SettingsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { handlePremium, isPro, userProfile, membershipLoading, clearMembership } = useExpenseContext();

  const token = sessionStorage.getItem("token");
  const BASE_URL = process.env.REACT_APP_BACKEND_API;

  const userEmail = userProfile?.email || "";
  const userName = userProfile?.name || userEmail.split("@")[0] || "User";
  const userId = userProfile?.id || userProfile?._id || "—";

  const [currency, setCurrency] = useState(() => localStorage.getItem("vantage_currency") || "INR");
  const [orders, setOrders] = useState([]);

  // Contact Us / Support Form State
  const [supportForm, setSupportForm] = useState({
    name: userName,
    email: userEmail,
    subject: "",
    category: "General Enquiry",
    message: "",
  });
  const [supportSubmitting, setSupportSubmitting] = useState(false);
  const [supportFeedback, setSupportFeedback] = useState({ type: "", text: "" });

  // Reset / Change Password Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState({ type: "", text: "" });

  // Sync prefilled user name/email once profile loads from backend
  useEffect(() => {
    setSupportForm((prev) => ({
      ...prev,
      name: prev.name || userName,
      email: prev.email || userEmail,
    }));
  }, [userName, userEmail]);

  // Fetch order history
  useEffect(() => {
    if (!token || !BASE_URL) return;
    let active = true;
    axios
      .get(`${BASE_URL}/purchase/orders`, { headers: { Authorization: token } })
      .then((res) => {
        if (active && res.data?.orders) {
          setOrders(res.data.orders);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token, BASE_URL, isPro]);

  const handleCurrencyChange = (val) => {
    setCurrency(val);
    localStorage.setItem("vantage_currency", val);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    localStorage.removeItem("vantage_overall_budget");
    localStorage.removeItem("vantage_category_budgets");
    if (clearMembership) clearMembership();
    dispatch(logout());
    navigate("/login");
  };

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    if (supportSubmitting) return;

    const trimmedName = supportForm.name.trim();
    const trimmedEmail = supportForm.email.trim();
    const trimmedSubject = supportForm.subject.trim();
    const trimmedMessage = supportForm.message.trim();

    if (trimmedName.length < 2) {
      setSupportFeedback({ type: "error", text: "Please enter your name (at least 2 characters)." });
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setSupportFeedback({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (trimmedSubject.length < 3) {
      setSupportFeedback({ type: "error", text: "Please enter a subject (at least 3 characters)." });
      return;
    }
    if (trimmedMessage.length < 10) {
      setSupportFeedback({ type: "error", text: "Please describe your issue or enquiry (at least 10 characters)." });
      return;
    }

    setSupportSubmitting(true);
    setSupportFeedback({ type: "", text: "" });

    try {
      const res = await axios.post(
        `${BASE_URL}/support`,
        {
          name: trimmedName,
          email: trimmedEmail,
          subject: trimmedSubject,
          category: supportForm.category,
          message: trimmedMessage,
        },
        token ? { headers: { Authorization: token } } : undefined
      );

      setSupportFeedback({
        type: "success",
        text: res.data?.message || "Your support request has been submitted successfully.",
      });
      setSupportForm((prev) => ({
        ...prev,
        subject: "",
        category: "General Enquiry",
        message: "",
      }));
    } catch (err) {
      setSupportFeedback({
        type: "error",
        text: err.response?.data?.error || "Failed to submit support request. Please try again.",
      });
    } finally {
      setSupportSubmitting(false);
    }
  };

  const handlePasswordChangeSubmit = async (e) => {
    e.preventDefault();
    if (passwordSubmitting) return;

    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!currentPassword) {
      setPasswordFeedback({ type: "error", text: "Please enter your current password." });
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setPasswordFeedback({ type: "error", text: "New password must be at least 6 characters long." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: "error", text: "New password and confirmation do not match." });
      return;
    }
    if (currentPassword === newPassword) {
      setPasswordFeedback({ type: "error", text: "New password must be different from your current password." });
      return;
    }

    setPasswordSubmitting(true);
    setPasswordFeedback({ type: "", text: "" });

    try {
      const res = await axios.post(
        `${BASE_URL}/password/change`,
        { currentPassword, newPassword, confirmPassword },
        { headers: { Authorization: token } }
      );
      setPasswordFeedback({
        type: "success",
        text: res.data?.message || "Your password has been updated successfully.",
      });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setPasswordFeedback({
        type: "error",
        text: err.response?.data?.error || "Failed to update password. Please verify your current password.",
      });
    } finally {
      setPasswordSubmitting(false);
    }
  };

  const proBenefits = [
    {
      icon: <FiBarChart2 />,
      title: "Advanced Analytics",
      desc: "Access the exclusive Analytics page and explore detailed financial insights.",
    },
    {
      icon: <FiTrendingUp />,
      title: "Financial Insights",
      desc: "Better understand spending patterns and expense trends through available analytics.",
    },
    {
      icon: <FiAward />,
      title: "Premium Experience",
      desc: "Access the application's Pro-exclusive functionality.",
    },
    {
      icon: <FiSliders />,
      title: "More Control",
      desc: "Make better financial decisions using the additional insights available to Pro users.",
    },
  ];

  const formatDate = (d) => {
    if (!d) return "—";
    try {
      return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    } catch (e) {
      return "—";
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "880px" }}>
      {/* Header */}
      <div>
        <span style={{ fontSize: "11px", color: "var(--vo-cyan)", fontWeight: 700, letterSpacing: "0.08em" }}>
          SYSTEM CONFIGURATION
        </span>
        <h2 style={{ fontSize: "22px", fontWeight: 800, margin: "2px 0 0 0", color: "#fff" }}>
          Account, Membership & Support
        </h2>
      </div>

      {/* Section A: Account Information & Membership Status (No duplicate Upgrade CTA here) */}
      <div className="vo-card" style={{ padding: "24px" }} data-testid="settings-account-section">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "16px",
            marginBottom: "20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "var(--vo-radius-full)",
                background: "linear-gradient(135deg, #10b981 0%, #06b6d4 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "20px",
                fontWeight: 800,
                color: "#fff",
              }}
            >
              {userName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <h3 style={{ margin: 0, fontSize: "17px", color: "#fff", fontWeight: 700 }}>
                  {userName}
                </h3>
                {isPro && <ProBadge label="PRO MEMBER" />}
              </div>
              <span style={{ fontSize: "12px", color: "var(--vo-text-muted)" }}>
                {userEmail || "Authenticated Session"}
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "14px",
            fontSize: "12px",
          }}
        >
          <div style={{ background: "var(--vo-bg-surface)", padding: "12px 14px", borderRadius: "var(--vo-radius-md)" }}>
            <span style={{ color: "var(--vo-text-muted)", fontSize: "10.5px", fontWeight: 600 }}>MEMBERSHIP TIER</span>
            <div style={{ color: isPro ? "var(--vo-amber-bright)" : "#fff", fontWeight: 700, marginTop: "4px" }}>
              {isPro ? "Pro Member (Active)" : "Free Tier"}
            </div>
          </div>

          <div style={{ background: "var(--vo-bg-surface)", padding: "12px 14px", borderRadius: "var(--vo-radius-md)" }}>
            <span style={{ color: "var(--vo-text-muted)", fontSize: "10.5px", fontWeight: 600 }}>USER IDENTIFIER</span>
            <div style={{ color: "var(--vo-text-code)", fontFamily: "var(--vo-font-mono)", marginTop: "4px", overflow: "hidden", textOverflow: "ellipsis" }}>
              {userId}
            </div>
          </div>

          {isPro ? (
            <div style={{ background: "var(--vo-bg-surface)", padding: "12px 14px", borderRadius: "var(--vo-radius-md)" }}>
              <span style={{ color: "var(--vo-text-muted)", fontSize: "10.5px", fontWeight: 600 }}>PRO ACTIVATED / EXPIRY</span>
              <div style={{ color: "var(--vo-emerald-bright)", fontWeight: 600, marginTop: "4px" }}>
                {formatDate(userProfile?.proActivatedAt)} {userProfile?.premiumExpiry ? `→ ${formatDate(userProfile.premiumExpiry)}` : ""}
              </div>
            </div>
          ) : (
            <div style={{ background: "var(--vo-bg-surface)", padding: "12px 14px", borderRadius: "var(--vo-radius-md)" }}>
              <span style={{ color: "var(--vo-text-muted)", fontSize: "10.5px", fontWeight: 600 }}>SECURITY SESSION</span>
              <div style={{ color: "var(--vo-emerald-bright)", fontWeight: 600, marginTop: "4px" }}>
                Active JWT Bearer Session
              </div>
            </div>
          )}
        </div>

        {/* Transaction History if orders exist */}
        {orders.length > 0 && (
          <div style={{ marginTop: "18px", paddingTop: "16px", borderTop: "1px solid var(--vo-border-subtle)" }}>
            <div style={{ fontSize: "11px", color: "var(--vo-text-muted)", fontWeight: 700, marginBottom: "8px" }}>
              RECENT PAYMENT TRANSACTIONS
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {orders.slice(0, 3).map((ord) => (
                <div
                  key={ord.orderId}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "12px",
                    padding: "8px 12px",
                    background: "var(--vo-bg-surface)",
                    borderRadius: "var(--vo-radius-sm)",
                  }}
                >
                  <span className="vo-tabular" style={{ color: "var(--vo-text-secondary)" }}>
                    {ord.orderId}
                  </span>
                  <span className="vo-tabular" style={{ color: "#fff", fontWeight: 600 }}>
                    ₹{ord.amount || 1000}
                  </span>
                  <span
                    className={`vo-badge ${
                      ord.status === "SUCCESSFUL" ? "vo-badge-emerald" : ord.status === "PENDING" ? "vo-badge-cyan" : "vo-badge-rose"
                    }`}
                  >
                    {ord.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Section B: Pro Membership & Benefits (Single Upgrade to Pro CTA for Free users) */}
      <div className="vo-card" style={{ padding: "24px" }} data-testid="settings-benefits-section">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
          <div>
            <span style={{ fontSize: "10px", color: "var(--vo-amber-bright)", fontWeight: 700, letterSpacing: "0.08em" }}>
              {isPro ? "INCLUDED IN YOUR PLAN" : "PRO MEMBERSHIP"}
            </span>
            <h4 style={{ margin: "2px 0 0 0", fontSize: "16px", color: "#fff", fontWeight: 700 }}>
              Pro Features & Benefits
            </h4>
          </div>
          {!membershipLoading && !isPro && (
            <button className="vo-btn vo-btn-primary" onClick={handlePremium} data-testid="settings-upgrade-btn">
              <FiShield size={14} /> Upgrade to Pro
            </button>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "12px" }}>
          {proBenefits.map((benefit) => (
            <div
              key={benefit.title}
              style={{
                background: "var(--vo-bg-surface)",
                border: "1px solid var(--vo-border-subtle)",
                borderRadius: "var(--vo-radius-md)",
                padding: "14px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--vo-cyan)", fontWeight: 700, fontSize: "13px" }}>
                {benefit.icon}
                <span>{benefit.title}</span>
              </div>
              <p style={{ margin: "6px 0 0 0", fontSize: "12px", color: "var(--vo-text-secondary)", lineHeight: 1.45 }}>
                {benefit.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Section C: Contact Us / Customer Support */}
      <div className="vo-card" style={{ padding: "24px" }} data-testid="settings-support-section">
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
          <FiMail style={{ color: "var(--vo-cyan)" }} />
          <h4 style={{ margin: 0, fontSize: "16px", color: "#fff", fontWeight: 700 }}>
            Contact Us / Customer Support
          </h4>
        </div>
        <p style={{ margin: "0 0 18px 0", fontSize: "12px", color: "var(--vo-text-muted)" }}>
          Facing an issue, payment question, or have a feature suggestion? Send a direct support ticket.
        </p>

        {supportFeedback.text && (
          <div
            data-testid="support-feedback-banner"
            style={{
              marginBottom: "16px",
              padding: "10px 14px",
              borderRadius: "var(--vo-radius-md)",
              fontSize: "12.5px",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: supportFeedback.type === "success" ? "rgba(16, 185, 129, 0.14)" : "rgba(244, 63, 94, 0.14)",
              border: supportFeedback.type === "success" ? "1px solid rgba(16, 185, 129, 0.4)" : "1px solid rgba(244, 63, 94, 0.4)",
              color: supportFeedback.type === "success" ? "var(--vo-emerald-bright)" : "var(--vo-rose-bright)",
            }}
          >
            {supportFeedback.type === "success" ? <FiCheckCircle size={16} /> : <FiAlertCircle size={16} />}
            <span>{supportFeedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSupportSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
            <div>
              <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                NAME
              </label>
              <input
                type="text"
                className="vo-input"
                placeholder="Your full name"
                value={supportForm.name}
                onChange={(e) => setSupportForm({ ...supportForm, name: e.target.value })}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                EMAIL
              </label>
              <input
                type="email"
                className="vo-input"
                placeholder="you@example.com"
                value={supportForm.email}
                onChange={(e) => setSupportForm({ ...supportForm, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
            <div>
              <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                SUBJECT
              </label>
              <input
                type="text"
                className="vo-input"
                placeholder="Brief summary of your enquiry"
                value={supportForm.subject}
                onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                CATEGORY
              </label>
              <select
                className="vo-input"
                value={supportForm.category}
                onChange={(e) => setSupportForm({ ...supportForm, category: e.target.value })}
              >
                {SUPPORT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
              MESSAGE
            </label>
            <textarea
              rows={4}
              className="vo-input"
              placeholder="Describe your question, issue, or feedback in detail..."
              value={supportForm.message}
              onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })}
              required
              style={{ resize: "vertical" }}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="submit"
              className="vo-btn vo-btn-primary"
              disabled={supportSubmitting}
              data-testid="support-submit-btn"
            >
              <FiSend size={14} /> {supportSubmitting ? "Submitting..." : "Submit Support Request"}
            </button>
          </div>
        </form>
      </div>

      {/* Financial Preferences */}
      <div className="vo-card" style={{ padding: "24px" }}>
        <h4 style={{ margin: "0 0 16px 0", fontSize: "16px", color: "#fff", fontWeight: 700 }}>
          Financial Preferences
        </h4>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#fff" }}>Display Currency</div>
            <div style={{ fontSize: "11px", color: "var(--vo-text-muted)" }}>
              Base financial symbol for ledger records and charts
            </div>
          </div>
          <select
            value={currency}
            onChange={(e) => handleCurrencyChange(e.target.value)}
            className="vo-input"
            style={{ width: "180px", padding: "6px 10px" }}
          >
            <option value="INR">₹ INR (Indian Rupee)</option>
            <option value="USD">$ USD (US Dollar)</option>
            <option value="EUR">€ EUR (Euro)</option>
            <option value="GBP">£ GBP (British Pound)</option>
          </select>
        </div>
      </div>

      {/* Section D: Reset Password & Security Access */}
      <div className="vo-card" style={{ padding: "24px" }} data-testid="settings-security-section">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <FiKey style={{ color: "var(--vo-cyan)" }} />
            <h4 style={{ margin: 0, fontSize: "16px", color: "#fff", fontWeight: 700 }}>
              Reset Password & Security
            </h4>
          </div>
          <button onClick={handleLogout} className="vo-btn vo-btn-danger">
            <FiLogOut /> Terminate Session
          </button>
        </div>

        {passwordFeedback.text && (
          <div
            data-testid="password-feedback-banner"
            style={{
              marginBottom: "16px",
              padding: "10px 14px",
              borderRadius: "var(--vo-radius-md)",
              fontSize: "12.5px",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: passwordFeedback.type === "success" ? "rgba(16, 185, 129, 0.14)" : "rgba(244, 63, 94, 0.14)",
              border: passwordFeedback.type === "success" ? "1px solid rgba(16, 185, 129, 0.4)" : "1px solid rgba(244, 63, 94, 0.4)",
              color: passwordFeedback.type === "success" ? "var(--vo-emerald-bright)" : "var(--vo-rose-bright)",
            }}
          >
            {passwordFeedback.type === "success" ? <FiCheckCircle size={16} /> : <FiAlertCircle size={16} />}
            <span>{passwordFeedback.text}</span>
          </div>
        )}

        <form onSubmit={handlePasswordChangeSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
            <div>
              <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                CURRENT PASSWORD
              </label>
              <input
                type="password"
                className="vo-input"
                placeholder="Enter current password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                required
                autoComplete="current-password"
              />
            </div>

            <div>
              <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                NEW PASSWORD
              </label>
              <input
                type="password"
                className="vo-input"
                placeholder="Min 6 characters"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                required
                autoComplete="new-password"
              />
            </div>

            <div>
              <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                CONFIRM NEW PASSWORD
              </label>
              <input
                type="password"
                className="vo-input"
                placeholder="Re-enter new password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                required
                autoComplete="new-password"
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="submit"
              className="vo-btn vo-btn-secondary"
              disabled={passwordSubmitting}
              data-testid="change-password-btn"
            >
              <FiKey size={14} /> {passwordSubmitting ? "Updating Password..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
