import React, { useState } from "react";

const toLocalDateKey = (d) => {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function SpendingHeatmap({ expenses = [], onSelectDate }) {
  const [hoveredCell, setHoveredCell] = useState(null);

  // Group real expenses by local day string YYYY-MM-DD
  const dayMap = {};
  expenses.forEach((item) => {
    if (!item.createdAt) return;
    const d = new Date(item.createdAt);
    if (isNaN(d.getTime())) return;
    const key = toLocalDateKey(d);
    dayMap[key] = (dayMap[key] || 0) + (Number(item.price) || 0);
  });

  // Build 14 full weeks (Sun-Sat) ending on today's week
  const today = new Date();
  const totalWeeks = 14;
  const endSundayOffset = today.getDay(); // 0 = Sun
  const totalDays = (totalWeeks - 1) * 7 + endSundayOffset + 1;

  const days = [];
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const dateStr = toLocalDateKey(d);
    days.push({
      date: dateStr,
      amount: dayMap[dateStr] || 0,
      dayOfWeek: d.getDay(),
    });
  }

  const maxAmount = Math.max(...days.map((d) => d.amount), 500);

  const getCellColor = (amt) => {
    if (amt === 0) return "rgba(255, 255, 255, 0.04)";
    const ratio = amt / maxAmount;
    if (ratio < 0.25) return "rgba(16, 185, 129, 0.3)";
    if (ratio < 0.5) return "rgba(16, 185, 129, 0.65)";
    if (ratio < 0.75) return "#00e5ff";
    return "#00ffaa";
  };

  return (
    <div className="vo-card" style={{ padding: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", gap: "8px", flexWrap: "wrap" }}>
        <div>
          <span style={{ fontSize: "10px", color: "var(--vo-emerald-bright)", fontWeight: 700, letterSpacing: "0.08em" }}>
            TELEMETRY // CALENDAR INTENSITY
          </span>
          <h4 style={{ margin: "2px 0 0 0", fontSize: "15px", color: "#fff", fontWeight: 700 }}>
            Daily Spending Activity Matrix
          </h4>
        </div>
        {hoveredCell ? (
          <div className="vo-badge vo-badge-emerald vo-tabular">
            {hoveredCell.date}: ₹{hoveredCell.amount.toLocaleString("en-IN")}
          </div>
        ) : (
          <div className="vo-badge" style={{ background: "var(--vo-bg-surface-elevated)", color: "var(--vo-text-secondary)" }}>
            Last 14 Weeks
          </div>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", overflowX: "auto", paddingBottom: "6px" }}>
        {/* Weekday Labels */}
        <div
          style={{
            display: "grid",
            gridTemplateRows: "repeat(7, 16px)",
            gap: "5px",
            fontSize: "10px",
            color: "var(--vo-text-muted)",
            alignItems: "center",
            paddingRight: "4px",
            flexShrink: 0,
          }}
        >
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Heatmap Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateRows: "repeat(7, 16px)",
            gridAutoFlow: "column",
            gap: "5px",
            width: "max-content",
          }}
        >
          {days.map((d) => {
            const isHovered = hoveredCell?.date === d.date;
            return (
              <div
                key={d.date}
                onMouseEnter={() => setHoveredCell(d)}
                onMouseLeave={() => setHoveredCell(null)}
                onClick={() => onSelectDate && onSelectDate(d.date)}
                title={`${d.date}: ₹${d.amount.toLocaleString("en-IN")}`}
                style={{
                  width: "16px",
                  height: "16px",
                  borderRadius: "3px",
                  backgroundColor: getCellColor(d.amount),
                  border: isHovered ? "1px solid #fff" : "1px solid rgba(255, 255, 255, 0.05)",
                  cursor: "pointer",
                  boxShadow: isHovered ? "0 0 8px rgba(0, 255, 170, 0.6)" : "none",
                  transition: "all 0.15s",
                }}
              />
            );
          })}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "6px", marginTop: "12px", fontSize: "11px", color: "var(--vo-text-muted)" }}>
        <span>Less</span>
        <span style={{ width: "10px", height: "10px", background: "rgba(255, 255, 255, 0.04)", borderRadius: "2px" }} />
        <span style={{ width: "10px", height: "10px", background: "rgba(16, 185, 129, 0.3)", borderRadius: "2px" }} />
        <span style={{ width: "10px", height: "10px", background: "rgba(16, 185, 129, 0.65)", borderRadius: "2px" }} />
        <span style={{ width: "10px", height: "10px", background: "#00e5ff", borderRadius: "2px" }} />
        <span style={{ width: "10px", height: "10px", background: "#00ffaa", borderRadius: "2px" }} />
        <span>More Outflow</span>
      </div>
    </div>
  );
}
