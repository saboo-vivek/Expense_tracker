import React, { useState } from "react";

const toLocalDateKey = (input) => {
  if (!input) return "Recent";
  const d = new Date(input);
  if (isNaN(d.getTime())) return "Recent";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function CumulativeSpendingChart({ expenses = [], monthlyBudget = 35000 }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  // Group chronological in local timezone and calculate cumulative sum
  const dateMap = {};
  expenses.forEach((item) => {
    const key = toLocalDateKey(item.createdAt);
    dateMap[key] = (dateMap[key] || 0) + (Number(item.price) || 0);
  });

  const sortedDates = Object.keys(dateMap).sort();
  let cumulative = 0;
  const points = sortedDates.map((date) => {
    cumulative += dateMap[date];
    return {
      date,
      daily: dateMap[date],
      cumulative,
    };
  });

  if (points.length === 0) {
    return (
      <div className="vo-card" style={{ padding: "24px", minHeight: "260px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "var(--vo-text-muted)", fontSize: "13px" }}>No cumulative telemetry available.</span>
      </div>
    );
  }

  const width = 640;
  const height = 240;
  const padding = { top: 28, right: 30, bottom: 40, left: 60 };

  const maxVal = Math.max(monthlyBudget, ...points.map((p) => p.cumulative), 1000) * 1.1;

  const getX = (index) => {
    if (points.length === 1) return (padding.left + width - padding.right) / 2;
    return padding.left + (index / (points.length - 1)) * (width - padding.left - padding.right);
  };

  const getY = (val) => {
    return height - padding.bottom - (val / maxVal) * (height - padding.top - padding.bottom);
  };

  const coords = points.map((p, i) => `${getX(i)},${getY(p.cumulative)}`);
  const linePath = `M ${coords.join(" L ")}`;
  const areaPath = `${linePath} L ${getX(points.length - 1)},${height - padding.bottom} L ${getX(0)},${height - padding.bottom} Z`;

  const budgetY = getY(monthlyBudget);
  const budgetLabelY = Math.max(padding.top + 10, budgetY - 6);

  return (
    <div className="vo-card" style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "8px" }}>
        <div>
          <span style={{ fontSize: "10px", color: "var(--vo-emerald-bright)", fontWeight: 700, letterSpacing: "0.08em" }}>
            TELEMETRY // ACCUMULATION
          </span>
          <h4 style={{ margin: "2px 0 0 0", fontSize: "15px", color: "#fff", fontWeight: 700 }}>
            Cumulative Outflow vs Budget
          </h4>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center", fontSize: "11px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "12px", height: "2px", background: "#10b981", display: "inline-block" }} />
            <span style={{ color: "var(--vo-text-secondary)" }}>Outflow</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "12px", height: "2px", borderTop: "2px dashed var(--vo-amber-bright)", display: "inline-block" }} />
            <span style={{ color: "var(--vo-text-muted)" }}>Budget Limit</span>
          </div>
        </div>
      </div>

      <div style={{ width: "100%", overflowX: "auto" }}>
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto", display: "block" }}>
          <defs>
            <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Y-Axis Gridlines & Labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = height - padding.bottom - ratio * (height - padding.top - padding.bottom);
            const val = Math.round(ratio * maxVal);
            return (
              <g key={ratio}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={width - padding.right}
                  y2={y}
                  stroke="rgba(255, 255, 255, 0.05)"
                  strokeDasharray="4 4"
                />
                <text
                  x={padding.left - 8}
                  y={y + 4}
                  fill="var(--vo-text-muted)"
                  fontSize="10"
                  textAnchor="end"
                  className="vo-tabular"
                >
                  ₹{val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                </text>
              </g>
            );
          })}

          {/* Budget reference line */}
          <line
            x1={padding.left}
            y1={budgetY}
            x2={width - padding.right}
            y2={budgetY}
            stroke="var(--vo-amber-bright)"
            strokeDasharray="4 4"
            strokeWidth="1.5"
            opacity="0.75"
          />
          <text
            x={width - padding.right}
            y={budgetLabelY}
            fill="var(--vo-amber-bright)"
            fontSize="10"
            textAnchor="end"
            fontWeight="600"
            className="vo-tabular"
          >
            Budget: ₹{monthlyBudget.toLocaleString("en-IN")}
          </text>

          {/* Area & Line */}
          <path d={areaPath} fill="url(#emeraldGradient)" />
          <path
            d={linePath}
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points & X-Axis Labels */}
          {points.map((p, i) => {
            const cx = getX(i);
            const cy = getY(p.cumulative);
            const isHovered = hoveredIndex === i;

            return (
              <g key={p.date} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 5.5 : 3}
                  fill={isHovered ? "#00ffaa" : "#0d121b"}
                  stroke="#10b981"
                  strokeWidth="2"
                  style={{ cursor: "pointer" }}
                />
                {(i === 0 || i === points.length - 1 || (points.length > 5 && i % Math.ceil(points.length / 5) === 0)) && (
                  <text
                    x={cx}
                    y={height - padding.bottom + 20}
                    fill="var(--vo-text-muted)"
                    fontSize="9.5"
                    textAnchor="middle"
                    className="vo-tabular"
                  >
                    {p.date.slice(5)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {hoveredIndex !== null && points[hoveredIndex] && (
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px", fontSize: "11px", color: "var(--vo-text-secondary)" }}>
          <span>Selected Date: <strong style={{ color: "#fff" }}>{points[hoveredIndex].date}</strong></span>
          <span>Cumulative: <strong style={{ color: "var(--vo-emerald-bright)" }}>₹{points[hoveredIndex].cumulative.toLocaleString("en-IN")}</strong></span>
        </div>
      )}
    </div>
  );
}
