"use client";

import { useEffect } from "react";

/*
 * Last-resort boundary: it catches failures in the root layout itself, so it
 * replaces the whole document and cannot rely on the layout's fonts, styles
 * or chrome. Everything it needs is inline — that is the point of the file,
 * not an oversight.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Root layout error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: "2rem",
          background: "#fdfbf7",
          color: "#1b1714",
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        <main style={{ maxWidth: "34rem" }}>
          <p
            style={{
              margin: 0,
              fontSize: "0.6875rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#3a332c",
              fontFamily: "system-ui, sans-serif",
              fontWeight: 600,
            }}
          >
            ORIGINA
          </p>
          <h1 style={{ margin: "1.25rem 0 0", fontSize: "2.25rem", fontWeight: 400, lineHeight: 1.1 }}>
            The site is temporarily unavailable.
          </h1>
          <p
            style={{
              margin: "1.25rem 0 0",
              fontSize: "1.0625rem",
              lineHeight: 1.72,
              color: "#4a423a",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            We hit an unexpected problem. Please try again shortly.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "2rem",
              minHeight: "3rem",
              padding: "0.875rem 1.75rem",
              border: 0,
              borderRadius: 0,
              background: "#161210",
              color: "#f8f4ec",
              fontSize: "0.8125rem",
              fontWeight: 600,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              cursor: "pointer",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            Try again
          </button>
          {error.digest ? (
            <p
              style={{
                marginTop: "2rem",
                paddingTop: "1.25rem",
                borderTop: "1px solid rgba(27,23,20,0.16)",
                fontSize: "0.75rem",
                color: "#6f6459",
                fontFamily: "ui-monospace, monospace",
              }}
            >
              Reference {error.digest}
            </p>
          ) : null}
        </main>
      </body>
    </html>
  );
}
