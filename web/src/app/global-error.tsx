"use client";

/** Minimal global error UI — avoids Next.js default prerender issues on some Node versions. */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="he">
      <body>
        <main style={{ fontFamily: "system-ui, sans-serif", margin: "2rem", textAlign: "center" }}>
          <h1>אירעה שגיאה</h1>
          <p>נסו לרענן את העמוד. אם הבעיה נמשכת, צרו קשר עם ADWRKS.</p>
          <button type="button" onClick={() => reset()}>
            נסו שוב
          </button>
        </main>
      </body>
    </html>
  );
}