import type { Metadata } from "next";
import { sendContactAction } from "@/server/account-actions";
import { Flash, Field, PageIntro, PublicSection, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send a note to the Cedarline listing desk. Messages are stored for the brokers who watch the queue.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const query = await searchParams;
  return (
    <PublicSection>
      <PageIntro
        eyebrow="Contact"
        title="Write the desk"
        lede="Questions about a public listing, an open house, or an agent account land in the message queue. We store the note with your name and email."
      />
      <Flash error={query.error} notice={query.notice} />
      <form action={sendContactAction} className={`${panelClass} grid max-w-2xl gap-4`}>
        <Field label="Name">
          <input className={inputClass} name="name" required minLength={2} maxLength={80} autoComplete="name" />
        </Field>
        <Field label="Email">
          <input className={inputClass} name="email" type="email" required autoComplete="email" />
        </Field>
        <Field label="Subject">
          <input className={inputClass} name="subject" required minLength={3} maxLength={120} />
        </Field>
        <Field label="Message">
          <textarea className={`${inputClass} min-h-36`} name="message" required minLength={10} maxLength={4000} />
        </Field>
        <SubmitButton label="Send message" pendingLabel="Sending…" />
      </form>
    </PublicSection>
  );
}
