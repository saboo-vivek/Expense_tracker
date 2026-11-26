import React, { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../reduxComp/actions";
import { useExpenseContext } from "../reduxComp/ExpenseContext";
import "./VantageLayout.css";

import {
  FiGrid,
  FiList,
  FiBarChart2,
  FiPieChart,
  FiLayers,
  FiRepeat,
  FiSettings,
  FiPlus,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight,
  FiMenu,
  FiX,
  FiShield,
  FiLock,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";

import QuickExpenseModal from "../common/QuickExpenseModal";
import EasyKhataLogo from "../common/EasyKhataLogo";
import ProBadge from "../common/ProBadge";

export default function VantageLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    handlePremium,
    isPro,
    userProfile,
    membershipLoading,
    paymentState,
    clearPaymentState,
    clearMembership,
  } = useExpenseContext();

  const userName = userProfile?.name || userProfile?.email?.split("@")[0] || "User";

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    localStorage.removeItem("vantage_overall_budget");
    localStorage.removeItem("vantage_category_budgets");
    if (clearMembership) clearMembership();
    dispatch(logout());
    navigate("/login");
  };

  const navLinks = [
    { to: "/home", label: "Dashboard", icon: <FiGrid className="link-icon" /> },
    { to: "/transactions", label: "Transactions", icon: <FiList className="link-icon" /> },
    { to: "/analytics", label: "Analytics", icon: <FiBarChart2 className="link-icon" />, proOnly: true },
    { to: "/budgets", label: "Budgets", icon: <FiPieChart className="link-icon" /> },
    { to: "/categories", label: "Categories", icon: <FiLayers className="link-icon" /> },
    { to: "/recurring", label: "Recurring", icon: <FiRepeat className="link-icon" /> },
    { to: "/settings", label: "Settings", icon: <FiSettings className="link-icon" /> },
  ];

  const getPageTitle = () => {
    const current = navLinks.find(
      (l) => l.to === location.pathname || (l.to === "/home" && location.pathname === "/")
    );
    return current ? current.label : "EasyKhata";
  };

  return (
    <div className="vantage-shell">
      {/* Sidebar Navigation */}
      <aside className={`vantage-sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-header">
          <NavLink to="/home" className="brand-badge" onClick={() => setMobileOpen(false)}>
            <EasyKhataLogo variant={collapsed ? "icon" : "full"} size={collapsed ? 32 : 36} isPro={isPro} />
          </NavLink>
          <button
            className="sidebar-collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <FiChevronRight size={18} /> : <FiChevronLeft size={18} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">{!collapsed && "Intelligence"}</div>
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar-link ${isActive || (item.to === "/home" && location.pathname === "/") ? "active" : ""}`
              }
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : ""}
            >
              {item.icon}
              {!collapsed && (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flex: 1 }}>
                  <span>{item.label}</span>
                  {item.proOnly && !isPro && (
                    <span
                      title="Pro Exclusive Feature"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "3px",
                        fontSize: "9.5px",
                        fontWeight: 700,
                        color: "var(--vo-amber-bright)",
                        background: "rgba(245, 158, 11, 0.12)",
                        border: "1px solid rgba(245, 158, 11, 0.3)",
                        padding: "1px 6px",
                        borderRadius: "9999px",
                      }}
                    >
                      <FiLock size={9} /> PRO
                    </span>
                  )}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-snippet">
            <div className="user-avatar">{userName.charAt(0).toUpperCase()}</div>
            {!collapsed && (
              <div className="user-meta">
                <span className="user-name">{userName}</span>
                <span className="user-plan" style={{ marginTop: "2px" }}>
                  {isPro ? (
                    <ProBadge label="PRO MEMBER" compact />
                  ) : (
                    <span style={{ color: "var(--vo-text-muted)" }}>FREE TIER</span>
                  )}
                </span>
              </div>
            )}
            {!collapsed && (
              <button
                onClick={handleLogout}
                className="user-logout-btn"
                title="Terminate Session / Logout"
                aria-label="Logout"
              >
                <FiLogOut size={16} />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Viewport */}
      <div className="vantage-main">
        {/* Topbar */}
        <header className="vantage-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <FiX /> : <FiMenu />}
            </button>
            <div className="page-headline">
              <span className="page-breadcrumbs">
                EASYKHATA // {location.pathname.replace("/", "").toUpperCase() || "DASHBOARD"}
              </span>
              <h1 className="page-title">{getPageTitle()}</h1>
            </div>
          </div>

          <div className="topbar-right">
            {!membershipLoading &&
              (isPro ? (
                <ProBadge label="PRO MEMBER" />
              ) : (
                <button className="topbar-premium-btn" onClick={handlePremium} data-testid="upgrade-to-pro-btn">
                  <FiShield size={14} />
                  <span>UPGRADE TO PRO</span>
                </button>
              ))}

            <button
              className="topbar-add-btn"
              onClick={() => setShowAddModal(true)}
            >
              <FiPlus size={16} />
              <span>LOG EXPENSE</span>
            </button>
          </div>
        </header>

        {/* Core Content */}
        <main className="vantage-content">
          {paymentState && paymentState.status !== "idle" && (
            <div
              data-testid="payment-status-banner"
              style={{
                marginBottom: "20px",
                padding: "12px 16px",
                borderRadius: "var(--vo-radius-md)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                fontSize: "13px",
                fontWeight: 600,
                background:
                  paymentState.status === "success"
                    ? "rgba(16, 185, 129, 0.14)"
                    : paymentState.status === "failed" || paymentState.status === "cancelled"
                    ? "rgba(244, 63, 94, 0.14)"
                    : "rgba(0, 229, 255, 0.12)",
                border:
                  paymentState.status === "success"
                    ? "1px solid rgba(16, 185, 129, 0.4)"
                    : paymentState.status === "failed" || paymentState.status === "cancelled"
                    ? "1px solid rgba(244, 63, 94, 0.4)"
                    : "1px solid rgba(0, 229, 255, 0.35)",
                color:
                  paymentState.status === "success"
                    ? "var(--vo-emerald-bright)"
                    : paymentState.status === "failed" || paymentState.status === "cancelled"
                    ? "var(--vo-rose-bright)"
                    : "var(--vo-cyan)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                {paymentState.status === "success" ? <FiCheckCircle size={18} /> : <FiAlertCircle size={18} />}
                <span>{paymentState.message}</span>
              </div>
              <button
                type="button"
                onClick={clearPaymentState}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "inherit",
                  cursor: "pointer",
                  padding: "4px",
                }}
                aria-label="Dismiss payment notification"
              >
                <FiX size={16} />
              </button>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Quick Add Expense Modal */}
      {showAddModal && (
        <QuickExpenseModal onClose={() => setShowAddModal(false)} />
      )}
    </div>
  );
}
