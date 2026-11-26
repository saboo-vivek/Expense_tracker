import React from "react";
import { FiAward } from "react-icons/fi";

export default function ProBadge({ label = "PRO MEMBER", compact = false }) {
  return (
    <span
      data-testid="pro-membership-badge"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: compact ? "4px" : "6px",
        padding: compact ? "2px 8px" : "5px 12px",
        borderRadius: "var(--vo-radius-full, 9999px)",
        background: "linear-gradient(135deg, rgba(245, 158, 11, 0.16) 0%, rgba(16, 185, 129, 0.12) 100%)",
        border: "1px solid rgba(245, 158, 11, 0.45)",
        color: "var(--vo-amber-bright, #fbbf24)",
        fontSize: compact ? "10px" : "11px",
        fontWeight: 700,
        letterSpacing: "0.06em",
        whiteSpace: "nowrap",
        boxShadow: "0 0 12px rgba(245, 158, 11, 0.12)",
      }}
    >
      <FiAward size={compact ? 11 : 13} />
      <span>{label}</span>
    </span>
  );
}
