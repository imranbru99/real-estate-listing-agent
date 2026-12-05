import type { Metadata } from "next";
import { publicBrand } from "@/lib/settings";
import { PublicSection } from "@/components/ui";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Cedarline listing desk, including what the description writer will and will not do.",
};

export default async function TermsPage() {
  const brand = await publicBrand();
  return (
    <PublicSection>
      <h1 className="font-display text-5xl">Terms</h1>
      <div className="mt-6 max-w-3xl space-y-4 text-base leading-7">
        <p>
          {brand.companyName} provides a workspace for listing facts, photo captions, open houses, and a drafted description.
          An agent is responsible for the numbers and highlight lines they enter. The writer rearranges those facts. It does not verify square footage, school zones, or permit history.
        </p>
        <p>
          A description stays in draft until a person with approval permission marks it approved.
          Publishing a listing as active is a separate choice. Active status is what places the home on the public index.
        </p>
        <p>
          The service does not submit listings to an MLS and does not guarantee that a buyer, a cooperating broker, or a portal will see the page.
          Photo files you reference must be ones you have the right to show. The SVG plates in /media are part of this application and may be used on listings inside it.
        </p>
        <p>
          Accounts may be deactivated by an admin. Brokers cannot delete users or edit role permissions unless an admin grants those permissions.
          The seeded broker role does not include them. Questions go to {brand.supportEmail}.
        </p>
      </div>
    </PublicSection>
  );
}
