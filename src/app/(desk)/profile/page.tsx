import { changePasswordAction, updateProfileAction } from "@/server/account-actions";
import { requireUser } from "@/server/session";
import { Flash, Field, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <>
      <PageIntro eyebrow="Account" title="Profile" lede="Your name and brokerage appear on the public listing when the file is active." />
      <Flash error={query.error} notice={query.notice} />
      <form action={updateProfileAction} className={`${panelClass} grid max-w-xl gap-4`}>
        <Field label="Name">
          <input className={inputClass} name="name" required defaultValue={user.name} />
        </Field>
        <Field label="Email">
          <input className={inputClass} value={user.email} readOnly />
        </Field>
        <Field label="Phone">
          <input className={inputClass} name="phone" defaultValue={user.phone} autoComplete="tel" />
        </Field>
        <Field label="Brokerage">
          <input className={inputClass} name="brokerage" defaultValue={user.brokerage} />
        </Field>
        <SubmitButton label="Save profile" />
      </form>
      <form action={changePasswordAction} className={`${panelClass} mt-6 grid max-w-xl gap-4`}>
        <h2 className="font-display text-2xl">Password</h2>
        <Field label="Current password">
          <input className={inputClass} type="password" name="current" required autoComplete="current-password" />
        </Field>
        <Field label="New password">
          <input className={inputClass} type="password" name="password" required minLength={8} maxLength={72} autoComplete="new-password" />
        </Field>
        <Field label="Confirm new password">
          <input className={inputClass} type="password" name="confirm" required autoComplete="new-password" />
        </Field>
        <SubmitButton label="Change password" variant="ghost" />
      </form>
    </>
  );
}
