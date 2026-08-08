import React from "react";

/** Move Over wordmark shown on the Payload admin login screen. */
export function Logo() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
        fontWeight: 700,
        fontSize: "20px",
        letterSpacing: "-0.02em",
        color: "currentColor",
      }}
    >
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "32px",
          height: "32px",
          borderRadius: "8px",
          background: "oklch(0.553 0.195 38.402)",
          color: "oklch(0.98 0.016 73.684)",
          fontSize: "16px",
          fontWeight: 800,
        }}
      >
        M
      </span>
      Move Over
    </div>
  );
}
