import React, { useState } from "react";

const CATEGORY_COLORS = {
  Food: "#10b981", // Emerald
  Travel: "#00e5ff", // Cyan
  Shopping: "#f59e0b", // Amber
  Rent: "#8b5cf6", // Violet
  Bill: "#f43f5e", // Rose
  Vehicles: "#38bdf8", // Sky
  Electronics: "#ec4899", // Pink
  Books: "#14b8a6", // Teal
  Other: "#64748b",
};

export default function CategoryDonutChart({ expenses = [], onSelectCategory }) {
  const [hoveredCategory, setHoveredCategory] = useState(null);

  // Group real categories
  const catMap = {};
  let total = 0;

  expenses.forEach((item) => {
    const cat = item.category || "Other";
    const amt = Number(item.price) || 0;
    catMap[cat] = (catMap[cat] || 0) + amt;
    total += amt;
  });

  const categories = Object.keys(catMap)
    .map((name) => ({
      name,
      amount: catMap[name],
      exactFraction: total > 0 ? catMap[name] / total : 0,
      percentage: total > 0 ? Math.round((catMap[name] / total) * 100) : 0,
      color: CATEGORY_COLORS[name] || "#64748b",
    }))
    .sort((a, b) => b.amount - a.amount);

  if (categories.length === 0) {
    return (
      <div className="vo-card" style={{ padding: "24px", minHeight: "260px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "var(--vo-text-muted)", fontSize: "13px" }}>No category distribution data available.</span>
      </div>
    );
  }

  // Calculate donut segments using exact fractions so the ring sums to 100% cleanly
  const size = 180;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedFraction = 0;

  return (
    <div className="vo-card" style={{ padding: "20px" }}>
      <div style={{ marginBottom: "16px" }}>
        <span style={{ fontSize: "10px", color: "var(--vo-cyan)", fontWeight: 700, letterSpacing: "0.08em" }}>
          TELEMETRY // BREAKDOWN
        </span>
        <h4 style={{ margin: "2px 0 0 0", fontSize: "15px", color: "#fff", fontWeight: 700 }}>
          Category Distribution
        </h4>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "24px", flexWrap: "wrap" }}>
        {/* SVG Donut */}
        <div style={{ position: "relative", width: size, height: size }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
            {/* Background ring */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke="var(--vo-bg-surface)"
              strokeWidth={strokeWidth}
            />

            {/* Slices */}
            {categories.map((c) => {
              const segLength = c.exactFraction * circumference;
              const strokeDasharray = `${segLength} ${circumference}`;
              const strokeDashoffset = -(accumulatedFraction * circumference);
              accumulatedFraction += c.exactFraction;

              const isHovered = hoveredCategory === c.name;

              return (
                <circle
                  key={c.name}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={c.color}
                  strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  style={{
                    cursor: "pointer",
                    transition: "stroke-width 0.2s ease, filter 0.2s ease",
                    filter: isHovered ? `drop-shadow(0 0 8px ${c.color})` : "none",
                  }}
                  onMouseEnter={() => setHoveredCategory(c.name)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  onClick={() => onSelectCategory && onSelectCategory(c.name)}
                />
              );
            })}
          </svg>

          {/* Centered Total / Hover Label */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              pointerEvents: "none",
            }}
          >
            <span style={{ fontSize: "10px", color: "var(--vo-text-muted)", textTransform: "uppercase" }}>
              {hoveredCategory || "Total Outflow"}
            </span>
            <span style={{ fontSize: "15px", fontWeight: 800, color: "#fff" }} className="vo-tabular">
              {hoveredCategory
                ? `₹${(catMap[hoveredCategory] || 0).toLocaleString("en-IN")}`
                : `₹${total.toLocaleString("en-IN")}`}
            </span>
          </div>
        </div>

        {/* Legend List */}
        <div style={{ flex: 1, minWidth: "170px", display: "flex", flexDirection: "column", gap: "6px" }}>
          {categories.slice(0, 6).map((c) => {
            const isHovered = hoveredCategory === c.name;
            return (
              <div
                key={c.name}
                onMouseEnter={() => setHoveredCategory(c.name)}
                onMouseLeave={() => setHoveredCategory(null)}
                onClick={() => onSelectCategory && onSelectCategory(c.name)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "5px 8px",
                  borderRadius: "var(--vo-radius-sm)",
                  background: isHovered ? "var(--vo-bg-surface-elevated)" : "transparent",
                  cursor: "pointer",
                  transition: "background 0.15s",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "var(--vo-radius-full)",
                      background: c.color,
                      boxShadow: `0 0 6px ${c.color}`,
                    }}
                  />
                  <span style={{ fontSize: "12px", color: isHovered ? "#fff" : "var(--vo-text-secondary)", fontWeight: 500 }}>
                    {c.name}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "12px", color: "#fff", fontWeight: 600 }} className="vo-tabular">
                    ₹{c.amount.toLocaleString("en-IN")}
                  </span>
                  <span style={{ fontSize: "11px", color: "var(--vo-text-muted)", width: "32px", textAlign: "right" }} className="vo-tabular">
                    {c.percentage}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
