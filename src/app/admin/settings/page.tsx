import { copywriterEnabled, publicBrand } from "@/lib/settings";
import { saveSettingsAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Flash, Field, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function SettingsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [brand, enabled] = await Promise.all([publicBrand(), copywriterEnabled()]);
  return (
    <>
      <PageIntro eyebrow="Settings" title="Desk settings" lede="The copywriter flag gates LISTING_COPY. Turn it off and both the queue button and the worker refuse to draft wording." />
      <Flash error={query.error} notice={query.notice} />
      <form action={saveSettingsAction} className={`${panelClass} grid max-w-xl gap-4`}>
        <Field label="Company name">
          <input className={inputClass} name="companyName" defaultValue={brand.companyName} required />
        </Field>
        <Field label="Support email">
          <input className={inputClass} name="supportEmail" type="email" defaultValue={brand.supportEmail} required />
        </Field>
        <Field label="Desk name">
          <input className={inputClass} name="deskName" defaultValue={brand.deskName} required />
        </Field>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="copywriterEnabled" value="yes" defaultChecked={enabled} />
          <span>copywriterEnabled — draft descriptions from listing facts.</span>
        </label>
        <SubmitButton label="Save settings" />
      </form>
    </>
  );
}
