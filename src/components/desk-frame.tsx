import type { ReactNode } from "react";
import Link from "next/link";
import { labelOf } from "@/lib/constants";
import { canEnterDesk } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import { logoutAction } from "@/server/auth-actions";
import { PrimaryNav, type NavLink } from "@/components/primary-nav";
import { SubmitButton } from "@/components/submit-button";
import { ThemeToggle } from "@/components/theme-toggle";

export function DeskFrame({ user, unread, children }: { user: SessionUser; unread: number; children: ReactNode }) {
  const links: NavLink[] = [
    { href: "/dashboard", label: "Overview", exact: true },
    { href: "/my-listings", label: "My listings" },
    { href: "/notifications", label: unread ? `Alerts (${unread})` : "Alerts" },
    { href: "/profile", label: "Profile" },
    { href: "/settings", label: "Settings" },
  ];
  if (canEnterDesk(user)) links.push({ href: "/admin", label: "Broker desk" });

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-elev">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <Link href="/dashboard" className="font-display text-2xl text-ink">
              Agent desk
            </Link>
            <p className="text-sm text-muted">
              {user.name} · {labelOf(user.role)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <form action={logoutAction}>
              <SubmitButton label="Sign out" pendingLabel="Signing out…" variant="ghost" />
            </form>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-3">
          <PrimaryNav links={links} />
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        {children}
      </main>
    </div>
  );
}
