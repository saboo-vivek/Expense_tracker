import React from "react";
import {
  FiTrendingUp,
  FiAlertCircle,
  FiZap,
  FiCalendar,
} from "react-icons/fi";

export default function FinancialInsightsCard({ expenses = [] }) {
  if (!expenses || expenses.length === 0) {
    return (
      <div className="vo-card" style={{ padding: "20px" }}>
        <h4 style={{ fontSize: "14px", color: "var(--vo-text-muted)", margin: 0 }}>
          INTELLIGENCE ENGINE // WAITING FOR TELEMETRY
        </h4>
        <p style={{ fontSize: "12px", color: "var(--vo-text-secondary)", marginTop: "8px", margin: 0 }}>
          Log transactions to trigger real-time spending insights, category breakdowns, and velocity forecasts.
        </p>
      </div>
    );
  }

  // 1. Calculate category distribution
  const categoryMap = {};
  let totalAmount = 0;
  const dayMap = {};

  expenses.forEach((item) => {
    const amt = Number(item.price) || 0;
    totalAmount += amt;

    const cat = item.category || "Unclassified";
    categoryMap[cat] = (categoryMap[cat] || 0) + amt;

    const dObj = item.createdAt ? new Date(item.createdAt) : null;
    const dateStr = dObj && !isNaN(dObj.getTime())
      ? `${dObj.getFullYear()}-${String(dObj.getMonth() + 1).padStart(2, "0")}-${String(dObj.getDate()).padStart(2, "0")}`
      : "Recent";
    dayMap[dateStr] = (dayMap[dateStr] || 0) + amt;
  });

  // Top category
  let topCategory = "";
  let topCatAmount = 0;
  Object.entries(categoryMap).forEach(([cat, amt]) => {
    if (amt > topCatAmount) {
      topCatAmount = amt;
      topCategory = cat;
    }
  });
  const topCatPercent = totalAmount > 0 ? Math.round((topCatAmount / totalAmount) * 100) : 0;

  // Peak spending day
  let peakDay = "";
  let peakDayAmount = 0;
  Object.entries(dayMap).forEach(([day, amt]) => {
    if (amt > peakDayAmount) {
      peakDayAmount = amt;
      peakDay = day;
    }
  });

  // Daily average
  const uniqueDaysCount = Math.max(1, Object.keys(dayMap).length);
  const dailyAverage = Math.round(totalAmount / uniqueDaysCount);

  return (
    <div className="vo-card" style={{ padding: "20px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <FiZap style={{ color: "var(--vo-cyan)" }} />
          <h4 style={{ fontSize: "14px", fontWeight: 700, margin: 0, letterSpacing: "0.05em", color: "#fff" }}>
            TELEMETRY INSIGHTS
          </h4>
        </div>
        <span className="vo-badge vo-badge-cyan">LIVE ANALYSIS</span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "12px",
        }}
      >
        {/* Top Category Insight */}
        <div
          style={{
            background: "var(--vo-bg-surface)",
            padding: "14px",
            borderRadius: "var(--vo-radius-md)",
            border: "1px solid var(--vo-border-subtle)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--vo-amber-bright)", fontSize: "12px", fontWeight: 600 }}>
            <FiAlertCircle size={14} /> DOMINANT EXPENDITURE
          </div>
          <div style={{ fontSize: "16px", fontWeight: 700, color: "#fff", marginTop: "6px" }}>
            {topCategory} ({topCatPercent}%)
          </div>
          <div style={{ fontSize: "11px", color: "var(--vo-text-muted)", marginTop: "4px" }}>
            Consumed ₹{topCatAmount.toLocaleString("en-IN")} of your recorded volume.
          </div>
        </div>

        {/* Daily Velocity Insight */}
        <div
          style={{
            background: "var(--vo-bg-surface)",
            padding: "14px",
            borderRadius: "var(--vo-radius-md)",
            border: "1px solid var(--vo-border-subtle)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--vo-cyan)", fontSize: "12px", fontWeight: 600 }}>
            <FiTrendingUp size={14} /> DAILY RUN-RATE
          </div>
          <div style={{ fontSize: "16px", fontWeight: 700, color: "#fff", marginTop: "6px" }} className="vo-tabular">
            ₹{dailyAverage.toLocaleString("en-IN")}/day
          </div>
          <div style={{ fontSize: "11px", color: "var(--vo-text-muted)", marginTop: "4px" }}>
            Active across {uniqueDaysCount} distinct transaction cycles.
          </div>
        </div>

        {/* Peak Outflow Insight */}
        <div
          style={{
            background: "var(--vo-bg-surface)",
            padding: "14px",
            borderRadius: "var(--vo-radius-md)",
            border: "1px solid var(--vo-border-subtle)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--vo-rose-bright)", fontSize: "12px", fontWeight: 600 }}>
            <FiCalendar size={14} /> PEAK DISBURSEMENT DAY
          </div>
          <div style={{ fontSize: "16px", fontWeight: 700, color: "#fff", marginTop: "6px" }} className="vo-tabular">
            ₹{peakDayAmount.toLocaleString("en-IN")}
          </div>
          <div style={{ fontSize: "11px", color: "var(--vo-text-muted)", marginTop: "4px" }}>
            Occurred on {peakDay || "N/A"}.
          </div>
        </div>
      </div>
    </div>
  );
}
