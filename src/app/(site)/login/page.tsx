import type { Metadata } from "next";
import Link from "next/link";
import { loginAction } from "@/server/auth-actions";
import { Flash, Field, PublicSection, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the Cedarline agent desk or the broker desk.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const query = await searchParams;
  const next = query.next || "/dashboard";
  return (
    <PublicSection>
      <h1 className="font-display text-5xl">Sign in</h1>
      <p className="mt-3 max-w-xl text-muted">Agents land on their listings. Brokers and admins land on the desk.</p>
      <Flash error={query.error} />
      <form action={loginAction} className={`${panelClass} mt-6 grid max-w-md gap-4`}>
        <input type="hidden" name="next" value={next} />
        <Field label="Email">
          <input className={inputClass} name="email" type="email" required autoComplete="username" />
        </Field>
        <Field label="Password">
          <input className={inputClass} name="password" type="password" required autoComplete="current-password" />
        </Field>
        <SubmitButton label="Sign in" pendingLabel="Signing in…" />
      </form>
      <p className="mt-4 text-sm">
        Need an agent account? <Link className="text-brand" href="/register">Register</Link>
      </p>
    </PublicSection>
  );
}
