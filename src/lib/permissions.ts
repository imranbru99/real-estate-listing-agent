export const PERMISSIONS = [
  {
    key: "listings.read.own",
    name: "Read own listings",
    description: "View listings assigned to the signed-in agent.",
  },
  {
    key: "listings.write.own",
    name: "Edit own listings",
    description: "Create and update the agent's own listing facts.",
  },
  {
    key: "listings.delete.own",
    name: "Delete own listings",
    description: "Remove a listing the agent owns, including its photos and open houses.",
  },
  {
    key: "listings.read.all",
    name: "Read every listing",
    description: "View the full listing register on the desk.",
  },
  {
    key: "listings.write",
    name: "Edit every listing",
    description: "Create and update any listing, including the assigned agent.",
  },
  {
    key: "listings.delete",
    name: "Delete any listing",
    description: "Remove any listing from the register.",
  },
  {
    key: "copy.generate",
    name: "Queue a description",
    description: "Enqueue a LISTING_COPY job that drafts headline and body from the facts.",
  },
  {
    key: "copy.approve",
    name: "Approve listing copy",
    description: "Mark a drafted description approved so it can appear on the public listing.",
  },
  {
    key: "photos.manage",
    name: "Manage photo records",
    description: "Add, edit, and remove photo captions, rooms, and local image paths.",
  },
  {
    key: "openhouses.manage",
    name: "Manage open houses",
    description: "Schedule and remove open-house windows on a listing.",
  },
  {
    key: "users.read",
    name: "Read users",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit users",
    description: "Create and update accounts. Brokers can edit agent accounts only.",
  },
  {
    key: "users.delete",
    name: "Delete users",
    description: "Remove accounts. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the description job queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due jobs from the desk.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change the brokerage name, support email, and copywriter flag.",
  },
  {
    key: "blog.write",
    name: "Edit blog",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing plans and testimonials.",
  },
  {
    key: "notifications.read",
    name: "Read all notifications",
    description: "View notifications across accounts.",
  },
  {
    key: "audit.read",
    name: "Read audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.listings",
    name: "Export listings",
    description: "Download the listing register as CSV.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View and clear messages sent from the public contact form.",
  },
  {
    key: "media.write",
    name: "Edit media library",
    description: "Record local image paths the desk can reuse on listings.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = [
  "listings.read.own",
  "listings.write.own",
  "listings.delete.own",
  "copy.generate",
  "photos.manage",
  "openhouses.manage",
];

const DESK_KEYS: PermissionKey[] = PERMISSIONS.map((item) => item.key).filter(
  (key) => !USER_PERMISSIONS.includes(key),
);

export function can(user: { permissions: string[] }, permission: string) {
  return user.permissions.includes(permission);
}

export function canEnterDesk(user: { role: string; permissions: string[] }) {
  if (user.role === "ADMIN" || user.role === "STAFF") return true;
  return user.permissions.some((key) => (DESK_KEYS as readonly string[]).includes(key));
}
