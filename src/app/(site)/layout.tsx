import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { publicBrand } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const brand = await publicBrand();
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter company={brand.companyName} email={brand.supportEmail} />
    </>
  );
}
