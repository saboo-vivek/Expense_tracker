import React from "react";

/**
 * Scalable SVG Brand Logo for EasyKhata.
 * Combines an open financial ledger/book with a crisp completion checkmark.
 * Renders a goldish metallic palette when `isPro` is true.
 */
export default function EasyKhataLogo({ variant = "full", size = 38, isPro = false }) {
  const gradIdBg = isPro ? "ekBgGradPro" : "ekBgGrad";
  const gradIdAccent = isPro ? "ekAccentGradPro" : "ekAccentGrad";

  const primaryStroke = isPro ? "#FBBF24" : "#00E5FF";
  const secondaryStroke = isPro ? "#F59E0B" : "#10B981";
  const checkStroke = isPro ? "#FEF08A" : "#00FFAA";
  const bgStart = isPro ? "#1D1609" : "#0D1829";
  const bgEnd = isPro ? "#0E0A04" : "#070C14";
  const accentStart = isPro ? "#FDE68A" : "#00E5FF";
  const accentEnd = isPro ? "#D97706" : "#10B981";

  const iconSvg = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="EasyKhata Logo"
      style={{
        flexShrink: 0,
        display: "block",
        filter: isPro ? "drop-shadow(0 0 8px rgba(245, 158, 11, 0.35))" : "none",
      }}
    >
      <defs>
        <linearGradient id={gradIdBg} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={bgStart} />
          <stop offset="100%" stopColor={bgEnd} />
        </linearGradient>
        <linearGradient id={gradIdAccent} x1="6" y1="8" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={accentStart} />
          <stop offset="100%" stopColor={accentEnd} />
        </linearGradient>
      </defs>
      <rect x="1.5" y="1.5" width="37" height="37" rx="10" fill={`url(#${gradIdBg})`} stroke={`url(#${gradIdAccent})`} strokeWidth="1.5" />
      <path
        d="M9 12.5C9 11.4 9.9 10.5 11 10.5H18.5C19.3 10.5 20 11.2 20 12V28.5C20 28.5 16.5 26.8 11 27.5C9.9 27.6 9 26.8 9 25.7V12.5Z"
        stroke={primaryStroke}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M31 12.5C31 11.4 30.1 10.5 29 10.5H21.5C20.7 10.5 20 11.2 20 12V28.5C20 28.5 23.5 26.8 29 27.5C30.1 27.6 31 26.8 31 25.7V12.5Z"
        stroke={secondaryStroke}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <line x1="12.5" y1="15.5" x2="17" y2="15.5" stroke={primaryStroke} strokeWidth="1.4" strokeLinecap="round" opacity="0.75" />
      <line x1="12.5" y1="19.5" x2="17" y2="19.5" stroke={primaryStroke} strokeWidth="1.4" strokeLinecap="round" opacity="0.75" />
      <path
        d="M23 19.2L25.2 21.4L28.5 16.5"
        stroke={checkStroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (variant === "icon") {
    return iconSvg;
  }

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "12px" }}>
      {iconSvg}
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
        <span
          style={{
            fontSize: "16px",
            fontWeight: 800,
            letterSpacing: "0.05em",
            color: isPro ? "#FDE68A" : "#FFFFFF",
            whiteSpace: "nowrap",
          }}
        >
          EASYKHATA
        </span>
        <span
          style={{
            fontSize: "10px",
            color: isPro ? "#F59E0B" : "var(--vo-cyan, #00e5ff)",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            fontWeight: 600,
            marginTop: "2px",
          }}
        >
          {isPro ? "Pro Financial Ledger" : "Financial Ledger"}
        </span>
      </div>
    </div>
  );
}
