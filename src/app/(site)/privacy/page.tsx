import type { Metadata } from "next";
import { publicBrand } from "@/lib/settings";
import { PublicSection } from "@/components/ui";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Cedarline stores account details, listing facts, photo paths, and contact messages.",
};

export default async function PrivacyPage() {
  const brand = await publicBrand();
  return (
    <PublicSection>
      <h1 className="font-display text-5xl">Privacy</h1>
      <div className="mt-6 max-w-3xl space-y-4 text-base leading-7">
        <p>
          {brand.companyName} stores the account you create: name, email, a password hash, optional phone and brokerage, and whether you want a notice when a description is drafted or approved.
          Sign-in uses an httpOnly cookie. The desk does not put the session token where page scripts can read it.
        </p>
        <p>
          Listing records hold the address, price, room counts, neighborhood, highlights, photo captions, and image paths you enter.
          Those paths point at files on this site or at an https address you supply. The desk does not download remote images into a paid vision service.
        </p>
        <p>
          Contact form messages are kept with the name, email, subject, and body you send, and with your account id if you were signed in.
          Brokers with the messages permission can read and delete them. Audit rows record who changed a listing, a role, or a setting.
        </p>
        <p>
          Public pages show active listings only. Draft copy, pending files, and sold files stay behind sign-in.
          You can ask {brand.supportEmail} to correct your profile or to remove a contact message.
        </p>
      </div>
    </PublicSection>
  );
}
