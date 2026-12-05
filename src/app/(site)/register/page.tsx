import type { Metadata } from "next";
import Link from "next/link";
import { registerAction } from "@/server/auth-actions";
import { Flash, Field, PublicSection, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = {
  title: "Register",
  description: "Create an agent account on Cedarline. New accounts can manage their own listings.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  return (
    <PublicSection>
      <h1 className="font-display text-5xl">Register as an agent</h1>
      <p className="mt-3 max-w-xl text-muted">New accounts receive the agent role. A broker can change that later from the user directory.</p>
      <Flash error={query.error} />
      <form action={registerAction} className={`${panelClass} mt-6 grid max-w-md gap-4`}>
        <Field label="Name">
          <input className={inputClass} name="name" required minLength={2} maxLength={80} autoComplete="name" />
        </Field>
        <Field label="Email">
          <input className={inputClass} name="email" type="email" required autoComplete="email" />
        </Field>
        <Field label="Password" hint="8 to 72 characters.">
          <input className={inputClass} name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" />
        </Field>
        <Field label="Confirm password">
          <input className={inputClass} name="confirm" type="password" required autoComplete="new-password" />
        </Field>
        <SubmitButton label="Create account" pendingLabel="Creating…" />
      </form>
      <p className="mt-4 text-sm">
        Already registered? <Link className="text-brand" href="/login">Sign in</Link>
      </p>
    </PublicSection>
  );
}
