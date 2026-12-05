import { updateNotifyAction } from "@/server/account-actions";
import { requireUser } from "@/server/session";
import { Flash, PageIntro, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <>
      <PageIntro eyebrow="Settings" title="Notices" lede="Choose whether the desk should leave a notification when a description is drafted or approved." />
      <Flash error={query.error} notice={query.notice} />
      <form action={updateNotifyAction} className={`${panelClass} max-w-xl`}>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="notifyOnCopy" value="yes" defaultChecked={user.notifyOnCopy} />
          <span>Notify me when copy is drafted or approved on my listings.</span>
        </label>
        <div className="mt-4">
          <SubmitButton label="Save preference" />
        </div>
      </form>
    </>
  );
}
