export const ERRORS: Record<string, string> = {
  credentials: "Email or password does not match an active account.",
  email: "Enter a valid email address.",
  password: "Use a password between 8 and 72 characters.",
  "password-match": "The password and confirmation do not match.",
  "password-current": "The current password does not match.",
  name: "Enter a name between 2 and 80 characters.",
  taken: "That email is already registered.",
  fields: "Check the form and try again.",
  address: "Enter a street address between 4 and 120 characters.",
  city: "Enter a city between 2 and 80 characters.",
  state: "Use a two-letter state code, or leave it blank.",
  postal: "Postal code must be 3 to 12 letters, numbers, spaces, or hyphens.",
  neighborhood: "Enter a neighborhood between 2 and 80 characters.",
  highlights: "Highlights must be 2,000 characters or fewer.",
  type: "Choose a property type.",
  status: "Choose draft, active, pending, or sold.",
  price: "Enter a price from $10,000 to $20,000,000.",
  beds: "Bedrooms must be a whole number from 0 to 12.",
  baths: "Baths must be a number from 0.5 to 12, in half-bath steps.",
  sqft: "Living area must be a whole number from 200 to 20,000 square feet.",
  agent: "Choose an active agent for this listing.",
  missing: "That record is not available.",
  forbidden: "Your role cannot do that.",
  "copywriter-off": "The copywriter is turned off. An admin can enable it in settings.",
  room: "Enter a room name between 2 and 40 characters.",
  caption: "Enter a caption between 8 and 240 characters.",
  path: "Use a site path such as /media/room.svg or an https URL.",
  sort: "Sort order must be a whole number from 0 to 999.",
  when: "Enter a start and end between 2020 and 2035.",
  "when-order": "The open house must end after it starts.",
  "when-long": "An open house window can be at most 12 hours.",
  note: "Keep the note to 240 characters.",
  headline: "Enter a headline between 8 and 140 characters.",
  body: "Enter a description between 40 and 6,000 characters.",
  subject: "Enter a subject between 3 and 120 characters.",
  message: "Enter a message between 10 and 4,000 characters.",
  confirm: "Confirm the deletion before continuing.",
  slug: "Use a slug of letters, numbers, and hyphens.",
  "slug-taken": "That slug is already used.",
  title: "Enter a title.",
  excerpt: "Enter a short excerpt.",
  content: "Enter the article body.",
  quote: "Enter the testimonial quote.",
  features: "Add at least one feature, one per line.",
  setting: "Check the setting values.",
  "user-missing": "That account was not found.",
  "user-self": "You cannot delete or deactivate your own account from this form.",
  "user-last-admin": "The desk must keep at least one active admin.",
  "user-has-listings": "Reassign this person's listings before deleting the account.",
  "user-role": "Brokers can create and edit agent accounts only.",
  "role-admin-lock": "The admin role must keep role editing and user deletion.",
  "role-system": "The admin, broker, and agent roles stay on the desk.",
  "role-in-use": "Move the people on this role before deleting it.",
  "role-name": "Role names use 2 to 32 letters, numbers, or underscores.",
  "photo-limit": "A listing can hold up to 24 photo records.",
  "open-limit": "A listing can hold up to 20 open houses.",
};

export const NOTICES: Record<string, string> = {
  registered: "Account created. You are signed in as an agent.",
  created: "Record created.",
  saved: "Changes saved.",
  deleted: "Record deleted.",
  "profile-saved": "Profile saved.",
  "password-changed": "Password changed.",
  "settings-saved": "Notification preference saved.",
  "desk-settings-saved": "Desk settings saved.",
  "copy-queued": "Description job queued. Run the queue from the desk, or run npm run jobs.",
  "copy-approved": "Description approved. Active listings can show it on the public page.",
  "copy-saved": "Description saved.",
  "photo-added": "Photo record saved.",
  "photo-saved": "Photo record updated.",
  "photo-removed": "Photo record removed.",
  "open-added": "Open house saved.",
  "open-removed": "Open house removed.",
  "contact-sent": "Message received. The desk stores it with the contact queue.",
  "notifications-read": "Notifications marked read.",
  "jobs-ran": "Due jobs have been processed.",
};

export function flashError(code: string | undefined) {
  if (!code) return null;
  return ERRORS[code] ?? null;
}

export function flashNotice(code: string | undefined) {
  if (!code) return null;
  return NOTICES[code] ?? null;
}

export function jobSummary(processed: string | undefined, completed: string | undefined, failed: string | undefined) {
  if (processed === undefined) return null;
  const values = [processed, completed ?? "0", failed ?? "0"].map((item) => Number(item));
  if (values.some((item) => !Number.isInteger(item) || item < 0 || item > 1000)) return null;
  const [ran, done, bad] = values;
  return `Processed ${ran} due job${ran === 1 ? "" : "s"}: ${done} completed, ${bad} failed.`;
}
