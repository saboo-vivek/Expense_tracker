import React from "react";

export default function TopCategoriesBarChart({ expenses = [] }) {
  const catMap = {};
  let total = 0;

  expenses.forEach((item) => {
    const cat = item.category || "Unclassified";
    const amt = Number(item.price) || 0;
    catMap[cat] = (catMap[cat] || 0) + amt;
    total += amt;
  });

  const categories = Object.keys(catMap)
    .map((name) => ({
      name,
      amount: catMap[name],
      percentage: total > 0 ? Math.round((catMap[name] / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  if (categories.length === 0) {
    return (
      <div className="vo-card" style={{ padding: "24px", minHeight: "260px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "var(--vo-text-muted)", fontSize: "13px" }}>No category rankings in selected range.</span>
      </div>
    );
  }

  return (
    <div className="vo-card" style={{ padding: "20px" }}>
      <div style={{ marginBottom: "16px" }}>
        <span style={{ fontSize: "10px", color: "var(--vo-amber-bright)", fontWeight: 700, letterSpacing: "0.08em" }}>
          TELEMETRY // RANKINGS
        </span>
        <h4 style={{ margin: "2px 0 0 0", fontSize: "15px", color: "#fff", fontWeight: 700 }}>
          Top Spending Categories
        </h4>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {categories.map((c, i) => (
          <div key={c.name}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
              <span style={{ color: "#fff", fontWeight: 600 }}>
                #{i + 1} {c.name}
              </span>
              <span style={{ color: "var(--vo-text-secondary)" }} className="vo-tabular">
                ₹{c.amount.toLocaleString("en-IN")} ({c.percentage}%)
              </span>
            </div>
            <div
              style={{
                height: "6px",
                width: "100%",
                background: "var(--vo-bg-surface-elevated)",
                borderRadius: "var(--vo-radius-full)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${c.percentage}%`,
                  background:
                    i === 0
                      ? "linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)"
                      : i === 1
                      ? "linear-gradient(90deg, #00e5ff 0%, #38bdf8 100%)"
                      : "linear-gradient(90deg, #10b981 0%, #00ffaa 100%)",
                  borderRadius: "var(--vo-radius-full)",
                  transition: "width 0.4s ease",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
