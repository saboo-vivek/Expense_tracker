import React, { useState, useEffect } from "react";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { addExpense, fetchExpenses, deleteExpense } from "../reduxComp/actions";
import { useExpenseContext } from "../reduxComp/ExpenseContext";
import { useNavigate } from "react-router-dom";

import MonthlySavingsChart from "../analytics/MonthlySavingsChart";
import SpendingTrendChart from "../analytics/SpendingTrendChart";
import CategoryDonutChart from "../analytics/CategoryDonutChart";

import {
  FiPlus,
  FiTrendingUp,
  FiDollarSign,
  FiCalendar,
  FiArrowUpRight,
  FiTrash2,
  FiCheckCircle,
  FiZap,
  FiLock,
  FiShield,
} from "react-icons/fi";

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { categories, isPro, handlePremium } = useExpenseContext();
  const reduxExpenses = useSelector((state) => state.expenses?.expenses) || [];

  const [formData, setFormData] = useState({
    price: "",
    description: "",
    category: "Food",
  });
  const [successToast, setSuccessToast] = useState(false);
  const [loading, setLoading] = useState(false);
  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    return Number(localStorage.getItem("vantage_overall_budget")) || 35000;
  });

  const token = sessionStorage.getItem("token");
  const BASE_URL = process.env.REACT_APP_BACKEND_API;

  // Always sync expenses & overall budget for the active session
  useEffect(() => {
    fetchData();
    fetchOverallBudget();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchOverallBudget = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${BASE_URL}/budgets`, {
        headers: { Authorization: token },
      });
      if (res.data?.budgets) {
        const overall = res.data.budgets.find((b) => b.category === "OVERALL");
        if (overall && overall.amount !== undefined) {
          setMonthlyBudget(Number(overall.amount));
          localStorage.setItem("vantage_overall_budget", String(overall.amount));
        }
      }
    } catch (err) {
      // safe fallback to localStorage/default
    }
  };

  const fetchData = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/pastentries`, {
        headers: { Authorization: token },
      });
      if (res.data) {
        dispatch(fetchExpenses(res.data));
      }
    } catch (err) {
      console.error("Error fetching transactions:", err);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!formData.price || !formData.description) return;

    try {
      setLoading(true);
      const res = await axios.post(`${BASE_URL}/addexpense`, formData, {
        headers: { Authorization: token },
      });

      if (res.status === 200 || res.status === 201) {
        dispatch(addExpense(res.data));
        setFormData({ price: "", description: "", category: "Food" });
        setSuccessToast(true);
        setTimeout(() => setSuccessToast(false), 2500);
      }
    } catch (error) {
      console.error("Error adding transaction:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await axios.delete(`${BASE_URL}/deletexpense/${id}`, {
        headers: { Authorization: token },
      });
      dispatch(deleteExpense(id));
    } catch (err) {
      console.error("Error deleting expense:", err);
    }
  };

  // Metrics
  const totalSpent = reduxExpenses.reduce(
    (sum, item) => sum + (Number(item.price) || 0),
    0
  );

  // Current month spending for Monthly Budget Allocation
  const now = new Date();
  const currentMonthSpent = reduxExpenses
    .filter((item) => {
      if (!item.createdAt) return false;
      const d = new Date(item.createdAt);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    })
    .reduce((sum, item) => sum + (Number(item.price) || 0), 0);

  const remainingBudget = Math.max(0, monthlyBudget - currentMonthSpent);
  const budgetUsagePercent =
    monthlyBudget > 0
      ? Math.min(100, Math.round((currentMonthSpent / monthlyBudget) * 100))
      : 0;

  const uniqueDays = new Set(
    reduxExpenses.map((e) => (e.createdAt ? e.createdAt.split("T")[0] : null)).filter(Boolean)
  ).size;
  const dailyAverage = uniqueDays > 0 ? Math.round(totalSpent / uniqueDays) : 0;

  const activeCategories = (categories || []).filter(
    (c) => c && !c.includes("Choose")
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Success Notification Banner */}
      {successToast && (
        <div
          style={{
            padding: "12px 18px",
            background: "rgba(16, 185, 129, 0.15)",
            border: "1px solid rgba(16, 185, 129, 0.4)",
            color: "var(--vo-emerald-bright)",
            borderRadius: "var(--vo-radius-md)",
            fontSize: "13px",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            boxShadow: "0 0 16px rgba(16, 185, 129, 0.2)",
          }}
        >
          <FiCheckCircle size={18} />
          Transaction successfully stamped to the ledger.
        </div>
      )}

      {/* KPI Financial Summary Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "16px",
        }}
      >
        {/* Total Outflow */}
        <div className="vo-card vo-card-glow-cyan" style={{ padding: "18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "11px", color: "var(--vo-text-muted)", fontWeight: 700, letterSpacing: "0.06em" }}>
              TOTAL DISBURSED
            </span>
            <div style={{ padding: "6px", background: "var(--vo-cyan-badge)", borderRadius: "var(--vo-radius-sm)", color: "var(--vo-cyan)" }}>
              <FiDollarSign size={16} />
            </div>
          </div>
          <div style={{ fontSize: "24px", fontWeight: 800, color: "#fff", marginTop: "8px" }} className="vo-tabular">
            ₹{totalSpent.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: "11px", color: "var(--vo-text-muted)", marginTop: "4px" }}>
            Real-time aggregate across all ledgers
          </div>
        </div>

        {/* Budget Allocation & Gauge */}
        <div className="vo-card vo-card-glow-emerald" style={{ padding: "18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "11px", color: "var(--vo-text-muted)", fontWeight: 700, letterSpacing: "0.06em" }}>
              MONTHLY BUDGET ALLOCATION
            </span>
            <span className={`vo-badge ${budgetUsagePercent > 80 ? "vo-badge-rose" : "vo-badge-emerald"}`}>
              {budgetUsagePercent}% USED
            </span>
          </div>
          <div style={{ fontSize: "24px", fontWeight: 800, color: "#fff", marginTop: "8px" }} className="vo-tabular">
            ₹{remainingBudget.toLocaleString("en-IN")} <span style={{ fontSize: "12px", color: "var(--vo-text-muted)" }}>remaining</span>
          </div>
          <div style={{ fontSize: "11px", color: "var(--vo-text-muted)", marginTop: "4px" }} className="vo-tabular">
            ₹{currentMonthSpent.toLocaleString("en-IN")} spent of ₹{monthlyBudget.toLocaleString("en-IN")} limit
          </div>
          {/* Progress bar */}
          <div style={{ height: "4px", background: "var(--vo-bg-surface-elevated)", borderRadius: "2px", marginTop: "10px", overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                width: `${budgetUsagePercent}%`,
                background: budgetUsagePercent > 80 ? "var(--vo-rose)" : "linear-gradient(90deg, #10b981, #00e5ff)",
                transition: "width 0.4s ease",
              }}
            />
          </div>
        </div>

        {/* Daily Run-Rate */}
        <div className="vo-card" style={{ padding: "18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "11px", color: "var(--vo-text-muted)", fontWeight: 700, letterSpacing: "0.06em" }}>
              DAILY BURN VELOCITY
            </span>
            <div style={{ padding: "6px", background: "rgba(245, 158, 11, 0.12)", borderRadius: "var(--vo-radius-sm)", color: "var(--vo-amber-bright)" }}>
              <FiTrendingUp size={16} />
            </div>
          </div>
          <div style={{ fontSize: "24px", fontWeight: 800, color: "#fff", marginTop: "8px" }} className="vo-tabular">
            ₹{dailyAverage.toLocaleString("en-IN")}<span style={{ fontSize: "12px", color: "var(--vo-text-muted)" }}>/day</span>
          </div>
          <div style={{ fontSize: "11px", color: "var(--vo-text-muted)", marginTop: "4px" }}>
            Velocity across active spending cycles
          </div>
        </div>

        {/* Total Ledger Entries */}
        <div className="vo-card" style={{ padding: "18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "11px", color: "var(--vo-text-muted)", fontWeight: 700, letterSpacing: "0.06em" }}>
              TRANSACTION VOLUME
            </span>
            <div style={{ padding: "6px", background: "var(--vo-violet-badge)", borderRadius: "var(--vo-radius-sm)", color: "#c4b5fd" }}>
              <FiCalendar size={16} />
            </div>
          </div>
          <div style={{ fontSize: "24px", fontWeight: 800, color: "#fff", marginTop: "8px" }} className="vo-tabular">
            {reduxExpenses.length} <span style={{ fontSize: "12px", color: "var(--vo-text-muted)" }}>entries</span>
          </div>
          <div style={{ fontSize: "11px", color: "var(--vo-text-muted)", marginTop: "4px" }}>
            Verified on MongoDB database
          </div>
        </div>
      </div>

      {/* Hero Interactive Row: Quick Logger + 3D Card */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "24px",
          alignItems: "stretch",
        }}
      >
        {/* Quick Expense Logger */}
        <div className="vo-card" style={{ padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <FiZap style={{ color: "var(--vo-cyan)" }} />
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#fff" }}>
                Instant Expense Logger
              </h3>
            </div>

            <form onSubmit={handleAddExpense}>
              <div style={{ marginBottom: "14px" }}>
                <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                  AMOUNT (₹)
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  className="vo-input vo-tabular"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  style={{ fontSize: "18px", fontWeight: 700 }}
                />
              </div>

              <div style={{ marginBottom: "14px" }}>
                <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                  DESCRIPTION
                </label>
                <input
                  type="text"
                  required
                  className="vo-input"
                  placeholder="e.g. Flight ticket, Grocery, Server fee"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ fontSize: "11px", color: "var(--vo-text-secondary)", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                  CATEGORY
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {activeCategories.map((cat) => {
                    const isSelected = formData.category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFormData({ ...formData, category: cat })}
                        style={{
                          background: isSelected ? "var(--vo-cyan)" : "var(--vo-bg-surface)",
                          color: isSelected ? "#06080d" : "var(--vo-text-secondary)",
                          border: isSelected ? "1px solid var(--vo-cyan)" : "1px solid var(--vo-border-medium)",
                          borderRadius: "var(--vo-radius-full)",
                          padding: "4px 10px",
                          fontSize: "11px",
                          fontWeight: 600,
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="vo-btn vo-btn-primary"
                style={{ width: "100%", padding: "11px" }}
                disabled={loading}
              >
                <FiPlus size={16} /> {loading ? "Stamping Transaction..." : "Stamp Transaction"}
              </button>
            </form>
          </div>
        </div>

        {/* Horizontal Monthly Savings Chart (Budget - Expenditure) */}
        <MonthlySavingsChart expenses={reduxExpenses} monthlyBudget={monthlyBudget} />
      </div>

      {/* Analytics Preview Row (Blurred & Locked for Free Users) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: "20px",
        }}
      >
        {[
          {
            key: "trend",
            title: "Daily Spending Trajectory",
            component: <SpendingTrendChart expenses={isPro ? reduxExpenses : []} />,
          },
          {
            key: "donut",
            title: "Category Distribution",
            component: <CategoryDonutChart expenses={isPro ? reduxExpenses : []} onSelectCategory={() => navigate("/analytics")} />,
          },
        ].map((card) =>
          isPro ? (
            <React.Fragment key={card.key}>{card.component}</React.Fragment>
          ) : (
            <div
              key={card.key}
              data-testid={`locked-dashboard-${card.key}`}
              style={{ position: "relative", borderRadius: "var(--vo-radius-lg)", overflow: "hidden" }}
            >
              <div style={{ filter: "blur(8px)", pointerEvents: "none", userSelect: "none", opacity: 0.45 }}>
                <div className="vo-card" style={{ padding: "20px", minHeight: "260px" }}>
                  <span style={{ fontSize: "10px", color: "var(--vo-cyan)", fontWeight: 700 }}>TELEMETRY // LOCKED</span>
                  <h4 style={{ margin: "4px 0 18px 0", color: "#fff" }}>{card.title}</h4>
                  <div style={{ height: "150px", background: "linear-gradient(135deg, rgba(0,229,255,0.18), rgba(16,185,129,0.14))", borderRadius: "8px" }} />
                </div>
              </div>

              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "24px",
                  textAlign: "center",
                  background: "rgba(6, 8, 13, 0.58)",
                  backdropFilter: "blur(3px)",
                  border: "1px solid rgba(245, 158, 11, 0.28)",
                  borderRadius: "var(--vo-radius-lg)",
                }}
              >
                <div
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "50%",
                    background: "rgba(245, 158, 11, 0.14)",
                    border: "1px solid rgba(245, 158, 11, 0.4)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--vo-amber-bright)",
                    marginBottom: "10px",
                  }}
                >
                  <FiLock size={18} />
                </div>
                <span style={{ fontSize: "10px", color: "var(--vo-amber-bright)", fontWeight: 700, letterSpacing: "0.08em" }}>
                  PRO EXCLUSIVE
                </span>
                <div style={{ fontSize: "15px", fontWeight: 700, color: "#fff", marginTop: "4px" }}>
                  {card.title}
                </div>
                <p style={{ fontSize: "12px", color: "var(--vo-text-secondary)", margin: "6px 0 14px 0", maxWidth: "260px" }}>
                  Upgrade to Pro Membership to unlock detailed visual analytics.
                </p>
                <button
                  type="button"
                  className="vo-btn vo-btn-primary"
                  onClick={handlePremium}
                  style={{ padding: "8px 16px", fontSize: "12px" }}
                >
                  <FiShield size={13} /> Upgrade to Pro
                </button>
              </div>
            </div>
          )
        )}
      </div>

      {/* Recent Ledger Stream */}
      <div className="vo-card" style={{ padding: "20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <div>
            <span style={{ fontSize: "10px", color: "var(--vo-cyan)", fontWeight: 700, letterSpacing: "0.08em" }}>
              LIVE FEED
            </span>
            <h4 style={{ margin: "2px 0 0 0", fontSize: "15px", color: "#fff", fontWeight: 700 }}>
              Recent Transactions
            </h4>
          </div>
          <button
            onClick={() => navigate("/transactions")}
            className="vo-btn vo-btn-ghost"
            style={{ fontSize: "12px", color: "var(--vo-cyan)" }}
          >
            Inspect Ledger <FiArrowUpRight size={14} />
          </button>
        </div>

        {reduxExpenses.length === 0 ? (
          <div style={{ padding: "30px", textAlign: "center", color: "var(--vo-text-muted)", fontSize: "13px" }}>
            No recorded transactions in database. Add your first expense above.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {reduxExpenses.slice(0, 6).map((item) => {
              const formattedDate = item.createdAt
                ? new Date(item.createdAt).toLocaleDateString("en-IN", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "Recent";

              return (
                <div
                  key={item._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 14px",
                    background: "var(--vo-bg-surface)",
                    borderRadius: "var(--vo-radius-md)",
                    border: "1px solid var(--vo-border-subtle)",
                    transition: "all 0.15s",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span className="vo-badge vo-badge-cyan" style={{ fontSize: "10px" }}>
                      {item.category || "General"}
                    </span>
                    <div>
                      <div style={{ fontSize: "13px", fontWeight: 600, color: "#fff" }}>
                        {item.description}
                      </div>
                      <div style={{ fontSize: "11px", color: "var(--vo-text-muted)" }}>
                        {formattedDate}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <span
                      style={{ fontSize: "14px", fontWeight: 700, color: "var(--vo-rose-bright)" }}
                      className="vo-tabular"
                    >
                      -₹{Number(item.price).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </span>
                    <button
                      onClick={() => handleDeleteExpense(item._id)}
                      className="vo-icon-action vo-icon-action-delete"
                      style={{ padding: "4px", color: "var(--vo-text-muted)" }}
                      title="Delete record"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
