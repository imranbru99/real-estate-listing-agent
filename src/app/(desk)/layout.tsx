import type { ReactNode } from "react";
import { prisma } from "@/lib/db";
import { DeskFrame } from "@/components/desk-frame";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function DeskLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const unread = await prisma.notification.count({ where: { userId: user.id, read: false } });
  return <DeskFrame user={user} unread={unread}>{children}</DeskFrame>;
}
