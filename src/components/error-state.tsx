"use client";

export function ErrorState({ reset }: { reset?: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">Something went wrong</p>
      <h1 className="mt-2 font-display text-4xl">The listing desk hit a problem loading this page.</h1>
      <p className="mt-4 text-muted">
        Refresh the page. If you were saving a listing, check that the record is still there before you enter it again.
      </p>
      {reset ? (
        <button
          type="button"
          className="mt-6 inline-flex min-h-11 items-center rounded-full bg-brand px-4 text-sm font-semibold text-brand-ink"
          onClick={reset}
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}
