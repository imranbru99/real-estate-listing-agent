import Link from "next/link";
import { btnPrimary } from "@/components/styles";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">404</p>
      <h1 className="mt-2 font-display text-5xl">That page is not on the listing desk.</h1>
      <p className="mt-4 text-muted">The address does not match a public page, an active listing, or a signed-in screen.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link className={btnPrimary} href="/">Home</Link>
        <Link className="inline-flex min-h-11 items-center text-brand" href="/listings">Active listings</Link>
      </div>
    </main>
  );
}
