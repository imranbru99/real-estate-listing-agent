import { LISTING_STATUSES, PROPERTY_TYPES, labelOf } from "@/lib/constants";
import { formatBaths } from "@/lib/format";
import { Field, inputClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

type ListingDefaults = {
  address: string;
  city: string;
  state: string;
  postalCode: string;
  priceCents: number;
  beds: number;
  baths: number;
  sqft: number;
  propertyType: string;
  status: string;
  neighborhood: string;
  highlights: string;
  agentId?: string;
};

export function ListingForm({
  action,
  listing,
  recordId,
  returnTo,
  agents,
  submitLabel,
}: {
  action: (formData: FormData) => Promise<void>;
  listing?: ListingDefaults;
  recordId?: string;
  returnTo: string;
  agents?: { id: string; name: string; email: string }[];
  submitLabel: string;
}) {
  const dollars = listing ? (listing.priceCents / 100).toFixed(listing.priceCents % 100 === 0 ? 0 : 2) : "";
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="returnTo" value={returnTo} />
      {recordId ? <input type="hidden" name="id" value={recordId} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Street address">
          <input className={inputClass} name="address" required minLength={4} maxLength={120} defaultValue={listing?.address ?? ""} />
        </Field>
        <Field label="City">
          <input className={inputClass} name="city" required minLength={2} maxLength={80} defaultValue={listing?.city ?? ""} />
        </Field>
        <Field label="State" hint="Two letters, optional.">
          <input className={inputClass} name="state" maxLength={2} defaultValue={listing?.state ?? ""} />
        </Field>
        <Field label="Postal code">
          <input className={inputClass} name="postalCode" maxLength={12} defaultValue={listing?.postalCode ?? ""} />
        </Field>
        <Field label="Neighborhood">
          <input className={inputClass} name="neighborhood" required minLength={2} maxLength={80} defaultValue={listing?.neighborhood ?? ""} />
        </Field>
        <Field label="List price (USD)" hint="From $10,000 to $20,000,000.">
          <input className={inputClass} name="price" inputMode="decimal" required defaultValue={dollars} />
        </Field>
        <Field label="Bedrooms" hint="0 for a studio, up to 12.">
          <input className={inputClass} name="beds" type="number" min={0} max={12} required defaultValue={listing?.beds ?? 3} />
        </Field>
        <Field label="Bathrooms" hint="Half baths use .5, such as 2.5.">
          <input className={inputClass} name="baths" inputMode="decimal" required defaultValue={listing ? formatBaths(listing.baths) : "2"} />
        </Field>
        <Field label="Living area (sq ft)">
          <input className={inputClass} name="sqft" type="number" min={200} max={20000} required defaultValue={listing?.sqft ?? 1500} />
        </Field>
        <Field label="Property type">
          <select className={inputClass} name="propertyType" defaultValue={listing?.propertyType ?? "Single family"}>
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status">
          <select className={inputClass} name="status" defaultValue={listing?.status ?? "draft"}>
            {LISTING_STATUSES.map((status) => (
              <option key={status} value={status}>
                {labelOf(status)}
              </option>
            ))}
          </select>
        </Field>
        {agents ? (
          <Field label="Assigned agent">
            <select className={inputClass} name="agentId" defaultValue={listing?.agentId ?? agents[0]?.id} required>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name} ({agent.email})
                </option>
              ))}
            </select>
          </Field>
        ) : null}
      </div>
      <Field label="Highlights" hint="One fact per line. The description writer uses these words, not filler.">
        <textarea className={`${inputClass} min-h-32`} name="highlights" maxLength={2000} defaultValue={listing?.highlights ?? ""} />
      </Field>
      <div>
        <SubmitButton label={submitLabel} />
      </div>
    </form>
  );
}
