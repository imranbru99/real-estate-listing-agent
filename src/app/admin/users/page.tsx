import Link from "next/link";
import { labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, StatusBadge, btnPrimary } from "@/components/ui";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const actor = await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({ include: { role: true, _count: { select: { listings: true } } }, orderBy: { name: "asc" } });
  return (
    <>
      <PageIntro eyebrow="Directory" title="Users" lede="Brokers can edit agent accounts. Deleting an account and changing roles stay with admins." />
      <Flash error={query.error} notice={query.notice} />
      {can(actor, "users.write") ? <Link className={btnPrimary} href="/admin/users/new">New user</Link> : null}
      <table className="mt-6 w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line text-muted">
            <th className="py-2">Name</th>
            <th className="py-2">Role</th>
            <th className="py-2">Listings</th>
            <th className="py-2">State</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-b border-line">
              <td className="py-3">
                <Link className="font-semibold" href={`/admin/users/${user.id}`}>{user.name}</Link>
                <div className="text-muted">{user.email}</div>
              </td>
              <td className="py-3">{labelOf(user.role.name)}</td>
              <td className="py-3">{user._count.listings}</td>
              <td className="py-3">{user.active ? <StatusBadge value="active" /> : "Inactive"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
