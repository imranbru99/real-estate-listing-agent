import Link from "next/link";
import { logoutAction } from "@/server/auth-actions";
import { prisma } from "@/lib/db";
import { canEnterDesk } from "@/lib/permissions";
import { getSetting } from "@/lib/settings";
import { getSessionUser } from "@/server/session";
import { PrimaryNav, type NavLink } from "@/components/primary-nav";
import { SubmitButton } from "@/components/submit-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Mark, btnGhost, btnPrimary } from "@/components/ui";

export async function SiteHeader() {
  const user = await getSessionUser();
  const company = await getSetting("companyName", "Cedarline");
  const unread = user ? await prisma.notification.count({ where: { userId: user.id, read: false } }) : 0;
  const links: NavLink[] = [
    { href: "/listings", label: "Listings" },
    { href: "/about", label: "About" },
    { href: "/features", label: "Features" },
    { href: "/pricing", label: "Pricing" },
    { href: "/blog", label: "Journal" },
    { href: "/contact", label: "Contact" },
  ];
  if (user) {
    links.push({ href: "/dashboard", label: "My desk" });
    links.push({ href: "/notifications", label: unread ? `Alerts (${unread})` : "Alerts" });
    if (canEnterDesk(user)) links.push({ href: "/admin", label: "Broker desk", exact: true });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-elev/95 backdrop-blur">
      <div className="relative mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
          <Mark />
          <span>{company}</span>
        </Link>
        <div className="flex flex-1 items-center justify-end gap-2 md:justify-between md:pl-6">
          <PrimaryNav links={links} />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <form action={logoutAction}>
                <SubmitButton label="Sign out" pendingLabel="Signing out…" variant="ghost" />
              </form>
            ) : (
              <>
                <Link className={btnGhost} href="/login">
                  Sign in
                </Link>
                <Link className={`${btnPrimary} hidden sm:inline-flex`} href="/register">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ company, email }: { company: string; email: string }) {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-xl">{company}</p>
          <p className="mt-2 max-w-xs text-sm text-muted">
            Listing descriptions and photo records for agents, brokers, and the people who approve the wording.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Product</p>
          <ul className="mt-2 grid gap-2 text-sm">
            <li><Link className="text-brand" href="/listings">Active listings</Link></li>
            <li><Link className="text-brand" href="/features">Features</Link></li>
            <li><Link className="text-brand" href="/pricing">Pricing</Link></li>
            <li><Link className="text-brand" href="/blog">Journal</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Policies</p>
          <ul className="mt-2 grid gap-2 text-sm">
            <li><Link className="text-brand" href="/privacy">Privacy</Link></li>
            <li><Link className="text-brand" href="/terms">Terms</Link></li>
            <li><Link className="text-brand" href="/contact">Contact</Link></li>
            <li><Link className="text-brand" href="/login">Sign in</Link></li>
          </ul>
          <p className="mt-4 text-sm text-muted">
            <a className="text-brand" href={`mailto:${email}`}>{email}</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
