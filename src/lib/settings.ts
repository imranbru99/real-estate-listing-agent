import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function copywriterEnabled() {
  return (await getSetting("copywriterEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, deskName] = await Promise.all([
    getSetting("companyName", "Cedarline"),
    getSetting("supportEmail", "desk@cedarline.test"),
    getSetting("deskName", "Listing desk"),
  ]);
  return { companyName, supportEmail, deskName };
}
