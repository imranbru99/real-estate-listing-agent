import type { Metadata } from "next";
import { PublicSection, panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Features",
  description: "Fact-based listing copy, photo captions, open houses, broker approval, and a job queue. No MLS push.",
};

const features = [
  {
    title: "Facts first",
    body: "Every listing stores address, city, price in cents, beds, baths, square feet, property type, status, neighborhood, and highlights. Status moves among draft, active, pending, and sold.",
  },
  {
    title: "Template writer",
    body: "A LISTING_COPY job reads those fields and writes a headline plus three short paragraphs. Half baths stay half baths. Highlight lines are joined into a sentence instead of being replaced with stock phrases.",
  },
  {
    title: "Broker approval",
    body: "Draft copy stays off the public page. A broker with the approve permission marks it approved. If the agent edits an approved draft, it returns to draft so the public page cannot drift.",
  },
  {
    title: "Photo records",
    body: "Each photo row is a room, a caption, a sort order, and a local path or https URL. The desk ships SVG plates under /media so a listing can be illustrated without a remote image service.",
  },
  {
    title: "Open houses",
    body: "Agents attach a start and end to the listing. The public page shows windows that have not ended. The desk keeps the full list, including ones already held.",
  },
  {
    title: "Copywriter switch",
    body: "Settings include copywriterEnabled. When it is off, the queue refuses new description jobs and a running job fails with a clear reason instead of writing copy.",
  },
];

export default function FeaturesPage() {
  return (
    <PublicSection>
      <h1 className="font-display text-5xl">What the listing desk actually does</h1>
      <p className="mt-3 max-w-3xl text-muted">
        The product is a working file for a listing: the numbers, the words, and the photo captions. It is not a portal that syndicates to an MLS.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {features.map((feature) => (
          <article key={feature.title} className={panelClass}>
            <h2 className="font-display text-2xl">{feature.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{feature.body}</p>
          </article>
        ))}
      </div>
    </PublicSection>
  );
}
