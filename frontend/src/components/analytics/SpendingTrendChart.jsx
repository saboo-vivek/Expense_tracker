import React, { useState } from "react";

const toLocalDateKey = (input) => {
  if (!input) return "Recent";
  const d = new Date(input);
  if (isNaN(d.getTime())) return "Recent";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function SpendingTrendChart({ expenses = [] }) {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Group real expenses by local date
  const dateMap = {};
  expenses.forEach((item) => {
    const d = toLocalDateKey(item.createdAt);
    dateMap[d] = (dateMap[d] || 0) + (Number(item.price) || 0);
  });

  // Sort chronological
  const sortedDates = Object.keys(dateMap).sort();
  const dataPoints = sortedDates.map((date) => ({
    date,
    amount: dateMap[date],
  }));

  if (dataPoints.length === 0) {
    return (
      <div className="vo-card" style={{ padding: "24px", minHeight: "260px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "var(--vo-text-muted)", fontSize: "13px" }}>No chronological expenditure records in selected range.</span>
      </div>
    );
  }

  // Calculate SVG scales
  const width = 640;
  const height = 240;
  const padding = { top: 20, right: 30, bottom: 40, left: 60 };

  const maxAmount = Math.max(...dataPoints.map((d) => d.amount), 500);
  const minAmount = 0;

  const getX = (index) => {
    if (dataPoints.length === 1) return (padding.left + width - padding.right) / 2;
    return padding.left + (index / (dataPoints.length - 1)) * (width - padding.left - padding.right);
  };

  const getY = (amount) => {
    return height - padding.bottom - ((amount - minAmount) / (maxAmount - minAmount)) * (height - padding.top - padding.bottom);
  };

  // Build SVG Path
  const points = dataPoints.map((d, i) => `${getX(i)},${getY(d.amount)}`);
  const linePath = `M ${points.join(" L ")}`;
  const areaPath = `${linePath} L ${getX(dataPoints.length - 1)},${height - padding.bottom} L ${getX(0)},${height - padding.bottom} Z`;

  return (
    <div className="vo-card" style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <div>
          <span style={{ fontSize: "10px", color: "var(--vo-cyan)", fontWeight: 700, letterSpacing: "0.08em" }}>
            TELEMETRY // DAILY TIMELINE
          </span>
          <h4 style={{ margin: "2px 0 0 0", fontSize: "15px", color: "#fff", fontWeight: 700 }}>
            Daily Spending Trajectory
          </h4>
        </div>
        {hoveredPoint && (
          <div className="vo-badge vo-badge-cyan vo-tabular">
            {hoveredPoint.date}: ₹{hoveredPoint.amount.toLocaleString("en-IN")}
          </div>
        )}
      </div>

      <div style={{ position: "relative", width: "100%", overflowX: "auto" }}>
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto", display: "block" }}>
          <defs>
            <linearGradient id="cyanGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.0" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = height - padding.bottom - ratio * (height - padding.top - padding.bottom);
            const val = Math.round(minAmount + ratio * (maxAmount - minAmount));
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

          {/* Area Fill */}
          <path d={areaPath} fill="url(#cyanGradient)" />

          {/* Stroke Line */}
          <path
            d={linePath}
            fill="none"
            stroke="#00e5ff"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glow)"
          />

          {/* Interactive Data points */}
          {dataPoints.map((d, i) => {
            const cx = getX(i);
            const cy = getY(d.amount);
            const isHovered = hoveredPoint?.date === d.date;

            return (
              <g key={d.date} onMouseEnter={() => setHoveredPoint(d)} onMouseLeave={() => setHoveredPoint(null)}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 6 : 3.5}
                  fill={isHovered ? "#00e5ff" : "#06080d"}
                  stroke="#00e5ff"
                  strokeWidth={isHovered ? 3 : 2}
                  style={{ cursor: "pointer", transition: "all 0.15s" }}
                />
                {/* Date label at bottom for selected steps */}
                {(i === 0 || i === dataPoints.length - 1 || (dataPoints.length > 5 && i % Math.ceil(dataPoints.length / 5) === 0)) && (
                  <text
                    x={cx}
                    y={height - padding.bottom + 20}
                    fill="var(--vo-text-muted)"
                    fontSize="9.5"
                    textAnchor="middle"
                    className="vo-tabular"
                  >
                    {d.date.slice(5)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
