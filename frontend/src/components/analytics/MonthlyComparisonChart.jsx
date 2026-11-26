import React, { useState } from "react";

export default function MonthlyComparisonChart({ expenses = [] }) {
  const [hoveredBar, setHoveredBar] = useState(null);

  // Group real expenses by YYYY-MM
  const monthMap = {};
  expenses.forEach((item) => {
    if (!item.createdAt) return;
    const d = new Date(item.createdAt);
    if (isNaN(d.getTime())) return;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthMap[key] = (monthMap[key] || 0) + (Number(item.price) || 0);
  });

  const sortedMonths = Object.keys(monthMap).sort().slice(-6); // Last 6 recorded months
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const data = sortedMonths.map((m) => {
    const [year, month] = m.split("-");
    return {
      key: m,
      label: `${monthNames[parseInt(month, 10) - 1]} '${year.slice(2)}`,
      amount: monthMap[m],
    };
  });

  if (data.length === 0) {
    return (
      <div className="vo-card" style={{ padding: "24px", minHeight: "240px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "var(--vo-text-muted)", fontSize: "13px" }}>Insufficient historical monthly records.</span>
      </div>
    );
  }

  const maxAmount = Math.max(...data.map((d) => d.amount), 1000);
  const trackHeight = 160;

  const formatCompact = (val) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
    return `₹${Math.round(val)}`;
  };

  const now = new Date();
  const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  return (
    <div className="vo-card" style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
        <div>
          <span style={{ fontSize: "10px", color: "var(--vo-cyan)", fontWeight: 700, letterSpacing: "0.08em" }}>
            TELEMETRY // MULTI-CYCLE
          </span>
          <h4 style={{ margin: "2px 0 0 0", fontSize: "15px", color: "#fff", fontWeight: 700 }}>
            Monthly Expenditure Comparison
          </h4>
        </div>
        {hoveredBar ? (
          <div className="vo-badge vo-badge-cyan vo-tabular">
            {hoveredBar.label}: ₹{hoveredBar.amount.toLocaleString("en-IN")}
          </div>
        ) : (
          <div className="vo-badge vo-tabular" style={{ background: "var(--vo-bg-surface-elevated)", color: "var(--vo-text-secondary)" }}>
            Last {data.length} {data.length === 1 ? "Month" : "Months"}
          </div>
        )}
      </div>

      {/* Bar Plot Area with Baseline */}
      <div style={{ position: "relative", paddingTop: "20px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-around",
            height: `${trackHeight}px`,
            padding: "0 12px",
            gap: "14px",
            borderBottom: "1px solid var(--vo-border-medium)",
          }}
        >
          {data.map((item) => {
            const barHeightPx = Math.max(12, Math.round((item.amount / maxAmount) * (trackHeight - 10)));
            const isHovered = hoveredBar?.key === item.key;
            const isCurrent = item.key === currentKey;

            return (
              <div
                key={item.key}
                onMouseEnter={() => setHoveredBar(item)}
                onMouseLeave={() => setHoveredBar(null)}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  height: "100%",
                  cursor: "pointer",
                }}
              >
                <span
                  className="vo-tabular"
                  style={{
                    fontSize: "11px",
                    color: isHovered ? "#fff" : isCurrent ? "var(--vo-emerald-bright)" : "var(--vo-text-secondary)",
                    fontWeight: isHovered || isCurrent ? 700 : 500,
                    marginBottom: "6px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatCompact(item.amount)}
                </span>
                <div
                  style={{
                    width: "100%",
                    maxWidth: "44px",
                    height: `${barHeightPx}px`,
                    background: isHovered
                      ? "linear-gradient(180deg, #00e5ff 0%, #0077ff 100%)"
                      : isCurrent
                      ? "linear-gradient(180deg, #10b981 0%, #059669 100%)"
                      : "linear-gradient(180deg, rgba(0, 229, 255, 0.7) 0%, rgba(0, 119, 255, 0.35) 100%)",
                    borderRadius: "6px 6px 0 0",
                    border: isCurrent
                      ? "1px solid rgba(16, 185, 129, 0.65)"
                      : "1px solid rgba(0, 229, 255, 0.45)",
                    boxShadow: isHovered
                      ? "0 0 18px rgba(0, 229, 255, 0.55)"
                      : isCurrent
                      ? "0 0 12px rgba(16, 185, 129, 0.25)"
                      : "none",
                    transition: "all 0.2s ease",
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* X-Axis Month Labels cleanly below the baseline */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-around",
            padding: "10px 12px 0 12px",
            gap: "14px",
          }}
        >
          {data.map((item) => {
            const isHovered = hoveredBar?.key === item.key;
            const isCurrent = item.key === currentKey;
            return (
              <div
                key={`label-${item.key}`}
                style={{
                  flex: 1,
                  textAlign: "center",
                  fontSize: "11px",
                  color: isHovered ? "#fff" : isCurrent ? "var(--vo-emerald-bright)" : "var(--vo-text-muted)",
                  fontWeight: isHovered || isCurrent ? 700 : 500,
                  whiteSpace: "nowrap",
                }}
              >
                {item.label}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
