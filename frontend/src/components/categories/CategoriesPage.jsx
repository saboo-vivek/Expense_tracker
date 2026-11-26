import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useExpenseContext } from "../reduxComp/ExpenseContext";
import { FiPlus, FiTag } from "react-icons/fi";

export default function CategoriesPage() {
  const { categories: contextCategories } = useExpenseContext();
  const reduxExpenses = useSelector((state) => state.expenses?.expenses) || [];

  const [customCategories, setCustomCategories] = useState(() => {
    const saved = localStorage.getItem("vantage_custom_categories");
    return saved ? JSON.parse(saved) : [];
  });
  const [newCatName, setNewCatName] = useState("");

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const trimmed = newCatName.trim();
    if (!customCategories.includes(trimmed)) {
      const updated = [...customCategories, trimmed];
      setCustomCategories(updated);
      localStorage.setItem("vantage_custom_categories", JSON.stringify(updated));
    }
    setNewCatName("");
  };

  const allCategories = Array.from(
    new Set([
      ...(contextCategories || []).filter((c) => c && !c.includes("Choose")),
      ...customCategories,
    ])
  );

  // Compute stats per category from real expenses
  const totalSpend = reduxExpenses.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  const statsMap = {};
  allCategories.forEach((cat) => {
    statsMap[cat] = { total: 0, count: 0 };
  });

  reduxExpenses.forEach((item) => {
    const cat = item.category || "Unclassified";
    if (!statsMap[cat]) {
      statsMap[cat] = { total: 0, count: 0 };
    }
    statsMap[cat].total += Number(item.price) || 0;
    statsMap[cat].count += 1;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <span style={{ fontSize: "11px", color: "var(--vo-cyan)", fontWeight: 700, letterSpacing: "0.08em" }}>
            CLASSIFICATION MATRIX
          </span>
          <h2 style={{ fontSize: "22px", fontWeight: 800, margin: "2px 0 0 0", color: "#fff" }}>
            Category Taxonomy & Volume
          </h2>
          <div style={{ fontSize: "12px", color: "var(--vo-text-muted)", marginTop: "4px" }}>
            Managing <strong style={{ color: "#fff" }}>{allCategories.length}</strong> active spending classifications
          </div>
        </div>

        {/* Add Category Form */}
        <form onSubmit={handleAddCategory} style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            className="vo-input"
            placeholder="New Category Label..."
            style={{ width: "200px", padding: "8px 12px", fontSize: "13px" }}
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
          />
          <button type="submit" className="vo-btn vo-btn-primary">
            <FiPlus /> Add
          </button>
        </form>
      </div>

      {/* Categories Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "16px",
        }}
      >
        {allCategories.map((cat) => {
          const stats = statsMap[cat] || { total: 0, count: 0 };
          const percent = totalSpend > 0 ? Math.round((stats.total / totalSpend) * 100) : 0;
          const avgTicket = stats.count > 0 ? Math.round(stats.total / stats.count) : 0;

          return (
            <div key={cat} className="vo-card" style={{ padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="vo-badge vo-badge-cyan" style={{ fontSize: "11px" }}>
                  <FiTag /> {cat}
                </span>
                <span className="vo-badge vo-badge-emerald vo-tabular">
                  {percent}% SHARE
                </span>
              </div>

              <div style={{ marginTop: "16px" }}>
                <div style={{ fontSize: "22px", fontWeight: 800, color: "#fff" }} className="vo-tabular">
                  ₹{stats.total.toLocaleString("en-IN")}
                </div>
                <div style={{ fontSize: "11px", color: "var(--vo-text-muted)", marginTop: "4px" }}>
                  Accumulated across <strong style={{ color: "var(--vo-text-primary)" }}>{stats.count}</strong> transactions
                </div>
              </div>

              <div
                style={{
                  marginTop: "14px",
                  paddingTop: "12px",
                  borderTop: "1px solid var(--vo-border-subtle)",
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "11px",
                  color: "var(--vo-text-secondary)",
                }}
              >
                <span>Average Ticket Size:</span>
                <span className="vo-tabular" style={{ color: "#fff", fontWeight: 600 }}>
                  ₹{avgTicket.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
