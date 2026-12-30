"use client";

import React from "react";

export class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // eslint-disable-next-line no-console
    console.error("ErrorBoundary captured:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: "24px",
            maxWidth: "550px",
            margin: "40px auto",
            background: "#fff",
            borderRadius: "16px",
            textAlign: "center",
          }}
        >
          <p style={{ margin: "0 0 16px", fontSize: "16px", color: "#c62828" }}>
            Ocurrió un error inesperado al cargar esta pantalla.
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.reload();
            }}
            style={{
              padding: "12px 28px",
              borderRadius: "10px",
              border: "none",
              background: "#362FC1",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Recargar pantalla
          </button>
          <button
            onClick={() => {
              window.location.href = "/";
            }}
            style={{
              marginTop: "10px",
              padding: "12px 28px",
              borderRadius: "10px",
              border: "2px solid #362FC1",
              background: "transparent",
              color: "#362FC1",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Ir al inicio
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
