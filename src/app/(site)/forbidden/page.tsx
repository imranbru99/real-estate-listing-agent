import type { Metadata } from "next";
import Link from "next/link";
import { PublicSection, btnPrimary } from "@/components/ui";

export const metadata: Metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <PublicSection>
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">403</p>
      <h1 className="mt-2 font-display text-5xl">That action is outside your role.</h1>
      <p className="mt-3 max-w-xl text-muted">
        Agents manage their own listings. Brokers can approve copy and edit records, and they cannot delete users or change role permissions.
      </p>
      <div className="mt-6 flex gap-3">
        <Link className={btnPrimary} href="/dashboard">My desk</Link>
        <Link className="inline-flex min-h-11 items-center text-brand" href="/">Home</Link>
      </div>
    </PublicSection>
  );
}
