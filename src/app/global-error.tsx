"use client";

import { RotateCcw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAF6EE",
          color: "#16261C",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "1.5rem",
        }}
      >
        <main
          style={{
            maxWidth: "32rem",
            width: "100%",
            textAlign: "center",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#6A2BE0",
            }}
          >
            Vijayanth Developers
          </p>
          <h1
            style={{
              marginTop: "0.75rem",
              marginBottom: 0,
              fontSize: "2.25rem",
              fontWeight: 600,
              lineHeight: 1.15,
              color: "#16261C",
              fontFamily: "Georgia, serif",
            }}
          >
            Something went wrong
          </h1>
          <p
            style={{
              marginTop: "1rem",
              marginBottom: 0,
              fontSize: "1rem",
              lineHeight: 1.6,
              color: "#414843",
            }}
          >
            The application encountered an unexpected error. Please try reloading the page.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "2rem",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              border: "none",
              borderRadius: "9999px",
              backgroundColor: "#1F4430",
              color: "#FAF6EE",
              padding: "0.75rem 1.75rem",
              fontSize: "0.875rem",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <RotateCcw aria-hidden="true" width={16} height={16} />
            Try Again
          </button>
        </main>
      </body>
    </html>
  );
}
