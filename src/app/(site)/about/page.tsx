import type { Metadata } from "next";
import { publicBrand } from "@/lib/settings";
import { PublicSection, panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "About",
  description: "Cedarline is a listing desk for agents who want the public description to match the facts on the file.",
};

export default async function AboutPage() {
  const brand = await publicBrand();
  return (
    <PublicSection>
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">About {brand.companyName}</p>
      <h1 className="mt-2 font-display text-5xl">A desk for the words and the pictures, not a feed into the MLS.</h1>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <article className={panelClass}>
          <h2 className="font-display text-2xl">Who uses it</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Agents keep their own listings: address, price, beds, baths, living area, property type, neighborhood, and the highlights they are willing to stand behind.
            Brokers review the drafted description and approve it before an active listing shows that wording in public.
            Admins run accounts, roles, the job queue, and the copywriter switch.
          </p>
        </article>
        <article className={panelClass}>
          <h2 className="font-display text-2xl">What it refuses to do</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            {brand.companyName} does not push listings to an MLS, and it does not call a paid image model.
            Photo records store a caption, a room name, and a path to a file you already have, including the SVG plates shipped with the desk.
            The description is a template over your facts. If a highlight is not on the form, it does not appear in the paragraph.
          </p>
        </article>
      </div>
      <article className={`${panelClass} mt-6`}>
        <h2 className="font-display text-2xl">How a listing moves</h2>
        <ol className="mt-3 grid gap-2 text-sm leading-6">
          <li>1. The agent saves the facts and any photo captions.</li>
          <li>2. Queue a description. The job waits until someone runs the queue.</li>
          <li>3. The writer fills headline and body and leaves the copy in draft.</li>
          <li>4. A broker approves it. Active listings then show that text beside the photos and open houses.</li>
        </ol>
      </article>
    </PublicSection>
  );
}
