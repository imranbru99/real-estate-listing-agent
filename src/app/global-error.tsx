"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f6f1e7", color: "#1c1915", margin: 0 }}>
        <main style={{ maxWidth: 640, margin: "0 auto", padding: "4rem 1rem" }}>
          <h1>Cedarline could not load.</h1>
          <p>The page failed before the listing desk could render. {error.digest ? `Reference ${error.digest}.` : "Try again."}</p>
          <button type="button" onClick={reset} style={{ marginTop: "1rem", padding: "0.6rem 1rem" }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
