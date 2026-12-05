import Link from "next/link";

export default function SiteNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="font-display text-4xl">We could not find that public page.</h1>
      <p className="mt-3 text-muted">Try the active listings or the journal.</p>
      <Link className="mt-4 inline-block text-brand" href="/listings">Browse listings</Link>
    </div>
  );
}
