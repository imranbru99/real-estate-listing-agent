import type { ReactNode } from "react";
import Link from "next/link";
import { labelOf } from "@/lib/constants";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import { logoutAction } from "@/server/auth-actions";
import { PrimaryNav, type NavLink } from "@/components/primary-nav";
import { SubmitButton } from "@/components/submit-button";
import { ThemeToggle } from "@/components/theme-toggle";

const allLinks: { href: string; label: string; exact?: boolean; permission: string | null }[] = [
  { href: "/admin", label: "Overview", exact: true, permission: null },
  { href: "/admin/listings", label: "Listings", permission: "listings.read.all" },
  { href: "/admin/copies", label: "Copy", permission: "copy.approve" },
  { href: "/admin/photos", label: "Photos", permission: "photos.manage" },
  { href: "/admin/open-houses", label: "Open houses", permission: "openhouses.manage" },
  { href: "/admin/jobs", label: "Jobs", permission: "jobs.read" },
  { href: "/admin/users", label: "Users", permission: "users.read" },
  { href: "/admin/roles", label: "Roles", permission: "roles.write" },
  { href: "/admin/notifications", label: "Notifications", permission: "notifications.read" },
  { href: "/admin/messages", label: "Messages", permission: "messages.read" },
  { href: "/admin/audit", label: "Audit", permission: "audit.read" },
  { href: "/admin/blog", label: "Journal", permission: "blog.write" },
  { href: "/admin/testimonials", label: "Testimonials", permission: "content.write" },
  { href: "/admin/pricing", label: "Pricing", permission: "content.write" },
  { href: "/admin/media", label: "Media", permission: "media.write" },
  { href: "/admin/settings", label: "Settings", permission: "settings.write" },
];

export function AdminFrame({ user, children }: { user: SessionUser; children: ReactNode }) {
  const links: NavLink[] = allLinks
    .filter((link) => !link.permission || can(user, link.permission))
    .map(({ href, label, exact }) => ({ href, label, exact }));

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-elev md:min-h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-2 px-4 py-4">
          <Link href="/admin" className="font-display text-xl text-ink">
            Listing desk
          </Link>
          <ThemeToggle />
        </div>
        <PrimaryNav links={links} orientation="column" />
        <div className="px-4 py-5 text-sm">
          <p className="font-semibold">{user.name}</p>
          <p className="text-muted">{labelOf(user.role)}</p>
          <form action={logoutAction} className="mt-3">
            <SubmitButton label="Sign out" pendingLabel="Signing out…" variant="ghost" />
          </form>
          <Link href="/" className="mt-3 inline-block text-sm text-brand">
            Public site
          </Link>
        </div>
      </aside>
      <main id="main" className="px-4 py-6 md:px-8">
        {children}
      </main>
    </div>
  );
}
