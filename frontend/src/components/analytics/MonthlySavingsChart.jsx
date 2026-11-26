import React, { useState } from "react";

export default function MonthlySavingsChart({ expenses = [], monthlyBudget = 35000 }) {
  const [hoveredMonth, setHoveredMonth] = useState(null);

  // Group real expenses by YYYY-MM
  const monthMap = {};
  expenses.forEach((item) => {
    if (!item.createdAt) return;
    const d = new Date(item.createdAt);
    if (isNaN(d.getTime())) return;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthMap[key] = (monthMap[key] || 0) + (Number(item.price) || 0);
  });

  const sortedMonths = Object.keys(monthMap).sort().slice(-6); // Last 6 recorded months (oldest -> newest or newest -> oldest)
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const data = sortedMonths
    .slice()
    .reverse() // Most recent month on top
    .map((m) => {
      const [year, month] = m.split("-");
      const spent = monthMap[m];
      const saving = monthlyBudget - spent;
      return {
        key: m,
        label: `${monthNames[parseInt(month, 10) - 1]} '${year.slice(2)}`,
        spent,
        saving,
      };
    });

  if (data.length === 0) {
    return (
      <div
        className="vo-card"
        style={{
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "260px",
        }}
      >
        <span style={{ color: "var(--vo-text-muted)", fontSize: "13px" }}>
          No monthly expense records available to compute savings.
        </span>
      </div>
    );
  }

  const maxAbsSaving = Math.max(...data.map((d) => Math.abs(d.saving)), 1000);
  const netSixMonthSaving = data.reduce((sum, d) => sum + d.saving, 0);

  const formatSigned = (val) => {
    const abs = Math.abs(Math.round(val)).toLocaleString("en-IN");
    return val >= 0 ? `+₹${abs}` : `-₹${abs}`;
  };

  return (
    <div
      className="vo-card"
      style={{
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: "16px",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <span style={{ fontSize: "10px", color: "var(--vo-emerald-bright)", fontWeight: 700, letterSpacing: "0.08em" }}>
            SAVINGS VELOCITY // BUDGET − EXPENDITURE
          </span>
          <h3 style={{ margin: "2px 0 0 0", fontSize: "16px", fontWeight: 700, color: "#fff" }}>
            Monthly Net Savings
          </h3>
        </div>

        {hoveredMonth ? (
          <div
            className={`vo-badge vo-tabular ${hoveredMonth.saving >= 0 ? "vo-badge-emerald" : "vo-badge-rose"}`}
            style={{ fontSize: "11px" }}
          >
            {hoveredMonth.label}: Spent ₹{hoveredMonth.spent.toLocaleString("en-IN")} | {formatSigned(hoveredMonth.saving)}
          </div>
        ) : (
          <div
            className={`vo-badge vo-tabular ${netSixMonthSaving >= 0 ? "vo-badge-emerald" : "vo-badge-rose"}`}
            style={{ fontSize: "11px" }}
          >
            Net: {formatSigned(netSixMonthSaving)}
          </div>
        )}
      </div>

      {/* Diverging Horizontal Bar Chart */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", flex: 1, justifyContent: "center" }}>
        {data.map((item) => {
          const isPositive = item.saving >= 0;
          const widthPercent = Math.max(6, Math.round((Math.abs(item.saving) / maxAbsSaving) * 100));
          const isHovered = hoveredMonth?.key === item.key;

          return (
            <div
              key={item.key}
              onMouseEnter={() => setHoveredMonth(item)}
              onMouseLeave={() => setHoveredMonth(null)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "4px 6px",
                borderRadius: "var(--vo-radius-sm)",
                background: isHovered ? "rgba(255, 255, 255, 0.03)" : "transparent",
                cursor: "pointer",
                transition: "background 0.15s ease",
              }}
            >
              {/* Month Label */}
              <span
                style={{
                  width: "54px",
                  flexShrink: 0,
                  fontSize: "12px",
                  fontWeight: isHovered ? 700 : 600,
                  color: isHovered ? "#fff" : "var(--vo-text-secondary)",
                }}
              >
                {item.label}
              </span>

              {/* Diverging Track around 0-center */}
              <div
                style={{
                  flex: 1,
                  height: "18px",
                  display: "flex",
                  alignItems: "center",
                  background: "var(--vo-bg-surface)",
                  borderRadius: "4px",
                  border: "1px solid var(--vo-border-subtle)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* Left Half: Negative / Reverse Direction (Red) */}
                <div
                  style={{
                    width: "50%",
                    height: "100%",
                    display: "flex",
                    justifyContent: "flex-end",
                    alignItems: "center",
                  }}
                >
                  {!isPositive && (
                    <div
                      style={{
                        width: `${widthPercent}%`,
                        height: "100%",
                        background: isHovered
                          ? "linear-gradient(270deg, #ff3366 0%, #f43f5e 100%)"
                          : "linear-gradient(270deg, rgba(255, 51, 102, 0.85) 0%, rgba(244, 63, 94, 0.55) 100%)",
                        borderRadius: "4px 0 0 4px",
                        boxShadow: isHovered ? "0 0 12px rgba(255, 51, 102, 0.55)" : "none",
                        transition: "width 0.35s ease, box-shadow 0.2s ease",
                      }}
                    />
                  )}
                </div>

                {/* Center Zero Baseline */}
                <div
                  style={{
                    width: "2px",
                    height: "100%",
                    background: "rgba(255, 255, 255, 0.22)",
                    flexShrink: 0,
                    zIndex: 2,
                  }}
                />

                {/* Right Half: Positive Savings (Emerald / Cyan) */}
                <div
                  style={{
                    width: "50%",
                    height: "100%",
                    display: "flex",
                    justifyContent: "flex-start",
                    alignItems: "center",
                  }}
                >
                  {isPositive && (
                    <div
                      style={{
                        width: `${widthPercent}%`,
                        height: "100%",
                        background: isHovered
                          ? "linear-gradient(90deg, #10b981 0%, #00e5ff 100%)"
                          : "linear-gradient(90deg, rgba(16, 185, 129, 0.85) 0%, rgba(0, 229, 255, 0.65) 100%)",
                        borderRadius: "0 4px 4px 0",
                        boxShadow: isHovered ? "0 0 12px rgba(16, 185, 129, 0.5)" : "none",
                        transition: "width 0.35s ease, box-shadow 0.2s ease",
                      }}
                    />
                  )}
                </div>
              </div>

              {/* Saving Value */}
              <span
                className="vo-tabular"
                style={{
                  width: "82px",
                  flexShrink: 0,
                  textAlign: "right",
                  fontSize: "12px",
                  fontWeight: 700,
                  color: isPositive ? "var(--vo-emerald-bright)" : "var(--vo-rose-bright)",
                }}
              >
                {formatSigned(item.saving)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Footer Legend & Budget Baseline */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid var(--vo-border-subtle)",
          paddingTop: "12px",
          fontSize: "11px",
          color: "var(--vo-text-muted)",
          flexWrap: "wrap",
          gap: "8px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "2px", background: "var(--vo-emerald)" }} />
            Surplus (Saved)
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "2px", background: "var(--vo-rose-bright)" }} />
            Deficit (Overspent)
          </span>
        </div>
        <span className="vo-tabular">
          Budget Cap: ₹{monthlyBudget.toLocaleString("en-IN")}/mo
        </span>
      </div>
    </div>
  );
}
