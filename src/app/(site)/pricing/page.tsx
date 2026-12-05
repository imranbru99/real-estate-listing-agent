import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PublicSection, panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Solo, broker, and brokerage desks for listing descriptions and photo records.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <PublicSection>
      <h1 className="font-display text-5xl">Pricing</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Plans cover the desk itself: listing records, the description queue, photo captions, and broker approval. There is no per-image model fee because the desk does not generate photographs.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className={`${panelClass} ${plan.highlighted ? "ring-2 ring-brand" : ""}`}>
            <h2 className="font-display text-2xl">{plan.name}</h2>
            <p className="mt-2 text-3xl font-semibold">
              {plan.price} <span className="text-base font-normal text-muted">{plan.period}</span>
            </p>
            <p className="mt-2 text-sm text-muted">{plan.description}</p>
            <ul className="mt-4 grid gap-2 text-sm">
              {plan.features.split("\n").filter(Boolean).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </PublicSection>
  );
}
