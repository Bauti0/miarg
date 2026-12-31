"use client";

import React from "react";

export function StandaloneHomeButton() {
  let [standalone, setStandalone] = React.useState(false);
  React.useEffect(() => {
    setStandalone(
      navigator.standalone === true ||
        window.matchMedia("(display-mode: standalone)").matches === true
    );
  }, []);

  if (!standalone) return null;

  return (
    <button
      onClick={() => {
        window.location.href = "/";
      }}
      aria-label="Volver al inicio"
      style={{
        position: "fixed",
        bottom: 16,
        right: 16,
        zIndex: 9999,
        width: 56,
        height: 56,
        borderRadius: "50%",
        background: "#362FC1",
        color: "#fff",
        border: "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 26,
        lineHeight: 1,
        cursor: "pointer",
        boxShadow: "0 4px 14px rgba(0,0,0,0.25)",
        fontFamily:
          "var(--font-inter), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif",
      }}
    >
      ↩
    </button>
  );
}