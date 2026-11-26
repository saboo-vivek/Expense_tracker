import React from "react";
import { FiCalendar } from "react-icons/fi";

export const RANGES = [
  { id: "7d", label: "7 Days" },
  { id: "month", label: "This Month" },
  { id: "last_month", label: "Last Month" },
  { id: "3m", label: "3 Months" },
  { id: "year", label: "This Year" },
  { id: "all", label: "All Time" },
];

export default function DateRangeSelector({ activeRange, onSelectRange }) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        background: "var(--vo-bg-surface)",
        padding: "4px",
        borderRadius: "var(--vo-radius-md)",
        border: "1px solid var(--vo-border-subtle)",
        flexWrap: "wrap",
      }}
    >
      <div style={{ padding: "0 8px", color: "var(--vo-text-muted)", display: "flex", alignItems: "center" }}>
        <FiCalendar size={14} />
      </div>
      {RANGES.map((r) => {
        const isSelected = activeRange === r.id;
        return (
          <button
            key={r.id}
            onClick={() => onSelectRange(r.id)}
            style={{
              background: isSelected ? "var(--vo-cyan-badge)" : "transparent",
              color: isSelected ? "var(--vo-cyan)" : "var(--vo-text-secondary)",
              border: isSelected ? "1px solid rgba(0, 229, 255, 0.35)" : "1px solid transparent",
              boxShadow: isSelected ? "0 0 10px rgba(0, 229, 255, 0.2)" : "none",
              borderRadius: "var(--vo-radius-sm)",
              padding: "5px 12px",
              fontSize: "12px",
              fontWeight: isSelected ? 700 : 500,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            {r.label}
          </button>
        );
      })}
    </div>
  );
}
