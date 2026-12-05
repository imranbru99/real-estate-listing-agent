import type { ReactNode } from "react";
import { AdminFrame } from "@/components/admin-frame";
import { requireDesk } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireDesk();
  return <AdminFrame user={user}>{children}</AdminFrame>;
}
