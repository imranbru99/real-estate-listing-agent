"use client";

import { ErrorState } from "@/components/error-state";

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main">
      <ErrorState reset={reset} />
      {error.digest ? <p className="sr-only">Reference {error.digest}</p> : null}
    </main>
  );
}
