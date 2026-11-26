import React, { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { FiAlertTriangle, FiCheckCircle, FiPlus, FiTrash2 } from "react-icons/fi";

export default function BudgetsPage() {
  const reduxExpenses = useSelector((state) => state.expenses?.expenses) || [];
  const token = sessionStorage.getItem("token");
  const BASE_URL = process.env.REACT_APP_BACKEND_API;

  // Load budgets from localStorage or defaults
  const [overallBudget, setOverallBudget] = useState(() => {
    return Number(localStorage.getItem("vantage_overall_budget")) || 35000;
  });

  const [categoryBudgets, setCategoryBudgets] = useState(() => {
    const saved = localStorage.getItem("vantage_category_budgets");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      Food: 10000,
      Travel: 6000,
      Shopping: 5000,
      Rent: 12000,
      Bill: 4000,
    };
  });

  const [newCat, setNewCat] = useState("Vehicles");
  const [newLimit, setNewLimit] = useState("");

  useEffect(() => {
    fetchBackendBudgets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchBackendBudgets = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${BASE_URL}/budgets`, {
        headers: { Authorization: token },
      });
      if (res.data?.budgets && res.data.budgets.length > 0) {
        const catMap = { ...categoryBudgets };
        res.data.budgets.forEach((b) => {
          if (b.category === "OVERALL") {
            setOverallBudget(b.amount);
          } else {
            catMap[b.category] = b.amount;
          }
        });
        setCategoryBudgets(catMap);
      }
    } catch (err) {
      // safe fallback to local
    }
  };

  const saveBudgets = async (newBudgets, catName, amount) => {
    setCategoryBudgets(newBudgets);
    localStorage.setItem("vantage_category_budgets", JSON.stringify(newBudgets));

    if (token && catName && amount !== undefined) {
      try {
        await axios.post(
          `${BASE_URL}/budgets`,
          { category: catName, amount: Number(amount), period: "MONTHLY" },
          { headers: { Authorization: token } }
        );
      } catch (e) {}
    }
  };

  const handleUpdateOverall = async (val) => {
    const num = Number(val) || 0;
    setOverallBudget(num);
    localStorage.setItem("vantage_overall_budget", num.toString());

    if (token) {
      try {
        await axios.post(
          `${BASE_URL}/budgets`,
          { category: "OVERALL", amount: num, period: "MONTHLY" },
          { headers: { Authorization: token } }
        );
      } catch (e) {}
    }
  };

  const handleAddCategoryBudget = (e) => {
    e.preventDefault();
    if (!newCat || !newLimit) return;
    const num = Number(newLimit);
    const updated = { ...categoryBudgets, [newCat]: num };
    saveBudgets(updated, newCat, num);
    setNewLimit("");
  };

  const handleDeleteCatBudget = (cat) => {
    const copy = { ...categoryBudgets };
    delete copy[cat];
    setCategoryBudgets(copy);
    localStorage.setItem("vantage_category_budgets", JSON.stringify(copy));
  };

  // Calculate actual spending in current month
  const now = new Date();
  const currentMonthExpenses = reduxExpenses.filter((item) => {
    if (!item.createdAt) return false;
    const d = new Date(item.createdAt);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });

  const totalSpentThisMonth = currentMonthExpenses.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  const overallUsedPercent = Math.min(100, Math.round((totalSpentThisMonth / (overallBudget || 1)) * 100));

  // Category actuals
  const catSpentMap = {};
  currentMonthExpenses.forEach((item) => {
    const cat = item.category || "Unclassified";
    catSpentMap[cat] = (catSpentMap[cat] || 0) + (Number(item.price) || 0);
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Header */}
      <div>
        <span style={{ fontSize: "11px", color: "var(--vo-emerald-bright)", fontWeight: 700, letterSpacing: "0.08em" }}>
          RESOURCE ALLOCATION
        </span>
        <h2 style={{ fontSize: "22px", fontWeight: 800, margin: "2px 0 0 0", color: "#fff" }}>
          Budget Management & Guardrails
        </h2>
        <div style={{ fontSize: "12px", color: "var(--vo-text-muted)", marginTop: "4px" }}>
          Track real-time spending progress against allocated financial caps
        </div>
      </div>

      {/* Master Budget Card */}
      <div className="vo-card vo-card-glow-emerald" style={{ padding: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <span style={{ fontSize: "11px", color: "var(--vo-text-muted)", fontWeight: 700 }}>
              OVERALL MONTHLY CEILING
            </span>
            <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "4px" }}>
              <span style={{ fontSize: "32px", fontWeight: 800, color: "#fff" }} className="vo-tabular">
                ₹{totalSpentThisMonth.toLocaleString("en-IN")}
              </span>
              <span style={{ fontSize: "16px", color: "var(--vo-text-muted)" }}>
                / ₹{overallBudget.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "12px", color: "var(--vo-text-secondary)" }}>Adjust Cap:</span>
            <input
              type="number"
              className="vo-input vo-tabular"
              style={{ width: "140px", padding: "6px 12px" }}
              value={overallBudget}
              onChange={(e) => handleUpdateOverall(e.target.value)}
            />
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ marginTop: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "6px" }}>
            <span style={{ color: overallUsedPercent > 80 ? "var(--vo-rose-bright)" : "var(--vo-emerald-bright)", fontWeight: 700 }}>
              {overallUsedPercent}% Utilized
            </span>
            <span style={{ color: "var(--vo-text-muted)" }} className="vo-tabular">
              ₹{Math.max(0, overallBudget - totalSpentThisMonth).toLocaleString("en-IN")} Available
            </span>
          </div>
          <div style={{ height: "8px", background: "var(--vo-bg-surface-elevated)", borderRadius: "4px", overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                width: `${overallUsedPercent}%`,
                background:
                  overallUsedPercent > 90
                    ? "var(--vo-rose)"
                    : overallUsedPercent > 75
                    ? "var(--vo-amber-bright)"
                    : "linear-gradient(90deg, #10b981 0%, #00ffaa 100%)",
                boxShadow: overallUsedPercent > 75 ? "0 0 10px rgba(244, 63, 94, 0.5)" : "none",
                transition: "width 0.4s ease",
              }}
            />
          </div>
        </div>
      </div>

      {/* Category Budgets Grid */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 700, margin: 0, color: "#fff" }}>
            Category-Specific Allocations
          </h3>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "16px",
          }}
        >
          {Object.entries(categoryBudgets).map(([category, limit]) => {
            const spent = catSpentMap[category] || 0;
            const percent = Math.min(100, Math.round((spent / (limit || 1)) * 100));
            const isWarning = percent >= 80 && percent < 100;
            const isExceeded = percent >= 100;

            return (
              <div
                key={category}
                className="vo-card"
                style={{
                  padding: "18px",
                  borderColor: isExceeded ? "rgba(244, 63, 94, 0.4)" : isWarning ? "rgba(245, 158, 11, 0.4)" : "var(--vo-border-subtle)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span className="vo-badge vo-badge-cyan">{category}</span>
                    {isExceeded ? (
                      <span className="vo-badge vo-badge-rose">
                        <FiAlertTriangle /> EXCEEDED
                      </span>
                    ) : isWarning ? (
                      <span className="vo-badge vo-badge-amber">
                        <FiAlertTriangle /> 80% LIMIT
                      </span>
                    ) : (
                      <span className="vo-badge vo-badge-emerald">
                        <FiCheckCircle /> HEALTHY
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteCatBudget(category)}
                    className="vo-icon-action vo-icon-action-delete"
                    style={{ padding: "4px", color: "var(--vo-text-muted)" }}
                    title="Remove Budget Rule"
                  >
                    <FiTrash2 size={13} />
                  </button>
                </div>

                <div style={{ marginTop: "14px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ fontSize: "18px", fontWeight: 700, color: "#fff" }} className="vo-tabular">
                    ₹{spent.toLocaleString("en-IN")}
                  </span>
                  <span style={{ fontSize: "12px", color: "var(--vo-text-muted)" }}>
                    of ₹{limit.toLocaleString("en-IN")}
                  </span>
                </div>

                <div style={{ height: "5px", background: "var(--vo-bg-surface-elevated)", borderRadius: "3px", marginTop: "8px", overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${percent}%`,
                      background: isExceeded ? "var(--vo-rose-bright)" : isWarning ? "var(--vo-amber-bright)" : "var(--vo-cyan)",
                      transition: "width 0.4s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}

          {/* Add Category Budget Card */}
          <div
            className="vo-card"
            style={{
              padding: "18px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              background: "rgba(13, 18, 27, 0.4)",
              borderStyle: "dashed",
            }}
          >
            <span style={{ fontSize: "12px", color: "var(--vo-text-secondary)", fontWeight: 600, marginBottom: "10px" }}>
              + Add Category Allocation
            </span>
            <form onSubmit={handleAddCategoryBudget} style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <input
                type="text"
                placeholder="Category (e.g. Travel)"
                className="vo-input"
                style={{ flex: 1, minWidth: "100px", padding: "6px 10px", fontSize: "12px" }}
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
              />
              <input
                type="number"
                placeholder="Monthly Limit (₹)"
                className="vo-input vo-tabular"
                style={{ width: "110px", padding: "6px 10px", fontSize: "12px" }}
                value={newLimit}
                onChange={(e) => setNewLimit(e.target.value)}
              />
              <button type="submit" className="vo-btn vo-btn-primary" style={{ padding: "6px 12px", fontSize: "12px" }}>
                <FiPlus /> Set
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
