"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { processDueJobs } from "@/lib/jobs";
import { PERMISSIONS, can } from "@/lib/permissions";
import { fail, ok } from "@/lib/redirects";
import { slugify, textValue, validateEmail, validatePassword, validatePersonName } from "@/lib/validators";
import { requirePermission } from "@/server/session";

const KNOWN = new Set<string>(PERMISSIONS.map((item) => item.key));
const SYSTEM_ROLES = new Set(["ADMIN", "STAFF", "USER"]);

function selectedPermissions(formData: FormData) {
  return formData
    .getAll("permissions")
    .map((value) => String(value))
    .filter((key) => KNOWN.has(key));
}

async function losesLastAdmin(userId: string, nextActive: boolean, nextRoleName: string) {
  const current = await prisma.user.findUnique({ where: { id: userId }, include: { role: true } });
  if (!current || current.role.name !== "ADMIN" || !current.active) return false;
  if (nextActive && nextRoleName === "ADMIN") return false;
  const others = await prisma.user.count({
    where: { active: true, id: { not: userId }, role: { name: "ADMIN" } },
  });
  return others === 0;
}

export async function saveSettingsAction(formData: FormData) {
  const user = await requirePermission("settings.write");
  const companyName = textValue(formData.get("companyName"));
  const supportEmail = textValue(formData.get("supportEmail")).toLowerCase();
  const deskName = textValue(formData.get("deskName"));
  const copywriterEnabled = formData.get("copywriterEnabled") === "yes" ? "true" : "false";
  if (companyName.length < 2 || companyName.length > 80) fail("/admin/settings", "setting");
  if (validateEmail(supportEmail)) fail("/admin/settings", "email");
  if (deskName.length < 2 || deskName.length > 80) fail("/admin/settings", "setting");
  const entries = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["deskName", deskName],
    ["copywriterEnabled", copywriterEnabled],
  ] as const;
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }
  await audit(user.id, "settings.update", "Setting", null, `Copywriter ${copywriterEnabled}.`);
  revalidatePath("/");
  ok("/admin/settings", "desk-settings-saved");
}

export async function runJobsAction() {
  const user = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await audit(
    user.id,
    "jobs.process",
    "Job",
    null,
    `Processed ${summary.processed}: ${summary.completed} completed, ${summary.failed} failed.`,
  );
  const params = new URLSearchParams({
    notice: "jobs-ran",
    processed: String(summary.processed),
    completed: String(summary.completed),
    failed: String(summary.failed),
  });
  const { redirect } = await import("next/navigation");
  redirect(`/admin/jobs?${params.toString()}`);
}

export async function createUserAction(formData: FormData) {
  const actor = await requirePermission("users.write");
  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") || "");
  const phone = textValue(formData.get("phone"));
  const brokerage = textValue(formData.get("brokerage"));
  let roleName = textValue(formData.get("role")) || "USER";
  if (validatePersonName(name)) fail("/admin/users/new", "name");
  if (validateEmail(email)) fail("/admin/users/new", "email");
  if (validatePassword(password)) fail("/admin/users/new", "password");
  if (!can(actor, "roles.write")) roleName = "USER";
  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) fail("/admin/users/new", "user-role");
  if (!can(actor, "roles.write") && role.name !== "USER") fail("/admin/users/new", "user-role");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) fail("/admin/users/new", "taken");
  const created = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      brokerage,
      passwordHash: await bcrypt.hash(password, 10),
      roleId: role.id,
      active: true,
    },
  });
  await audit(actor.id, "user.create", "User", created.id, `${email} as ${role.name}.`);
  ok(`/admin/users/${created.id}`, "created");
}

export async function updateUserAction(formData: FormData) {
  const actor = await requirePermission("users.write");
  const id = textValue(formData.get("id"));
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) fail("/admin/users", "user-missing");
  if (!can(actor, "roles.write") && target.role.name !== "USER") fail(`/admin/users/${id}`, "user-role");

  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const phone = textValue(formData.get("phone"));
  const brokerage = textValue(formData.get("brokerage"));
  const password = String(formData.get("password") || "");
  const active = formData.get("active") === "yes";
  let roleName = can(actor, "roles.write") ? textValue(formData.get("role")) : target.role.name;
  if (!roleName) roleName = target.role.name;
  if (validatePersonName(name)) fail(`/admin/users/${id}`, "name");
  if (validateEmail(email)) fail(`/admin/users/${id}`, "email");
  if (password && validatePassword(password)) fail(`/admin/users/${id}`, "password");
  if (id === actor.id && !active) fail(`/admin/users/${id}`, "user-self");

  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) fail(`/admin/users/${id}`, "user-role");
  if (await losesLastAdmin(id, active, role.name)) fail(`/admin/users/${id}`, "user-last-admin");
  const clash = await prisma.user.findFirst({ where: { email, id: { not: id } } });
  if (clash) fail(`/admin/users/${id}`, "taken");

  await prisma.user.update({
    where: { id },
    data: {
      name,
      email,
      phone,
      brokerage,
      active,
      roleId: role.id,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });
  await audit(actor.id, "user.update", "User", id, `${email} updated.`);
  ok(`/admin/users/${id}`, "saved");
}

export async function deleteUserAction(formData: FormData) {
  const actor = await requirePermission("users.delete");
  const id = textValue(formData.get("id"));
  if (textValue(formData.get("confirm")) !== "yes") fail(`/admin/users/${id}`, "confirm");
  if (id === actor.id) fail(`/admin/users/${id}`, "user-self");
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) fail("/admin/users", "user-missing");
  const listings = await prisma.listing.count({ where: { agentId: id } });
  if (listings > 0) fail(`/admin/users/${id}`, "user-has-listings");
  if (await losesLastAdmin(id, false, "USER")) fail(`/admin/users/${id}`, "user-last-admin");
  await prisma.user.delete({ where: { id } });
  await audit(actor.id, "user.delete", "User", id, `${target.email} deleted.`);
  ok("/admin/users", "deleted");
}

export async function updateRoleAction(formData: FormData) {
  const actor = await requirePermission("roles.write");
  const id = textValue(formData.get("id"));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) fail("/admin/roles", "missing");
  const description = textValue(formData.get("description"));
  if (description.length < 8 || description.length > 240) fail(`/admin/roles/${id}`, "fields");
  const keys = selectedPermissions(formData);
  if (role.name === "ADMIN" && (!keys.includes("roles.write") || !keys.includes("users.delete"))) {
    fail(`/admin/roles/${id}`, "role-admin-lock");
  }
  const permissions = await prisma.permission.findMany({ where: { key: { in: keys } } });
  await prisma.$transaction([
    prisma.role.update({ where: { id }, data: { description } }),
    prisma.rolePermission.deleteMany({ where: { roleId: id } }),
    prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    }),
  ]);
  await audit(actor.id, "role.update", "Role", id, `${role.name} permissions saved (${keys.length}).`);
  ok(`/admin/roles/${id}`, "saved");
}

export async function createRoleAction(formData: FormData) {
  const actor = await requirePermission("roles.write");
  const name = textValue(formData.get("name")).toUpperCase().replace(/\s+/g, "_");
  const description = textValue(formData.get("description"));
  if (!/^[A-Z][A-Z0-9_]{1,31}$/.test(name)) fail("/admin/roles", "role-name");
  if (description.length < 8 || description.length > 240) fail("/admin/roles", "fields");
  const existing = await prisma.role.findUnique({ where: { name } });
  if (existing) fail("/admin/roles", "taken");
  const role = await prisma.role.create({ data: { name, description } });
  await audit(actor.id, "role.create", "Role", role.id, name);
  ok(`/admin/roles/${role.id}`, "created");
}

export async function deleteRoleAction(formData: FormData) {
  const actor = await requirePermission("roles.write");
  const id = textValue(formData.get("id"));
  if (textValue(formData.get("confirm")) !== "yes") fail(`/admin/roles/${id}`, "confirm");
  const role = await prisma.role.findUnique({ where: { id }, include: { users: true } });
  if (!role) fail("/admin/roles", "missing");
  if (SYSTEM_ROLES.has(role.name)) fail(`/admin/roles/${id}`, "role-system");
  if (role.users.length > 0) fail(`/admin/roles/${id}`, "role-in-use");
  await prisma.role.delete({ where: { id } });
  await audit(actor.id, "role.delete", "Role", id, role.name);
  ok("/admin/roles", "deleted");
}

export async function saveBlogAction(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  const title = textValue(formData.get("title"));
  const excerpt = textValue(formData.get("excerpt"));
  const content = textValue(formData.get("content"));
  const authorName = textValue(formData.get("authorName"));
  const slugInput = textValue(formData.get("slug"));
  const published = formData.get("published") === "yes";
  const slug = slugify(slugInput || title);
  if (title.length < 4 || title.length > 140) fail(id ? `/admin/blog/${id}` : "/admin/blog/new", "title");
  if (excerpt.length < 12 || excerpt.length > 280) fail(id ? `/admin/blog/${id}` : "/admin/blog/new", "excerpt");
  if (content.length < 40 || content.length > 20000) fail(id ? `/admin/blog/${id}` : "/admin/blog/new", "content");
  if (authorName.length < 2 || authorName.length > 80) fail(id ? `/admin/blog/${id}` : "/admin/blog/new", "name");
  if (!slug) fail(id ? `/admin/blog/${id}` : "/admin/blog/new", "slug");
  const clash = await prisma.blogPost.findFirst({ where: { slug, ...(id ? { id: { not: id } } : {}) } });
  if (clash) fail(id ? `/admin/blog/${id}` : "/admin/blog/new", "slug-taken");
  if (id) {
    await prisma.blogPost.update({
      where: { id },
      data: { title, excerpt, content, authorName, slug, published },
    });
    await audit(actor.id, "blog.update", "BlogPost", id, title);
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    ok(`/admin/blog/${id}`, "saved");
  }
  const created = await prisma.blogPost.create({
    data: { title, excerpt, content, authorName, slug, published },
  });
  await audit(actor.id, "blog.create", "BlogPost", created.id, title);
  revalidatePath("/blog");
  ok(`/admin/blog/${created.id}`, "created");
}

export async function deleteBlogAction(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  if (textValue(formData.get("confirm")) !== "yes") fail(`/admin/blog/${id}`, "confirm");
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) fail("/admin/blog", "missing");
  await prisma.blogPost.delete({ where: { id } });
  await audit(actor.id, "blog.delete", "BlogPost", id, post.title);
  revalidatePath("/blog");
  ok("/admin/blog", "deleted");
}

export async function saveTestimonialAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const role = textValue(formData.get("role"));
  const quote = textValue(formData.get("quote"));
  const sortRaw = textValue(formData.get("sortOrder")) || "0";
  const published = formData.get("published") === "yes";
  const back = "/admin/testimonials";
  if (validatePersonName(name)) fail(back, "name");
  if (role.length < 2 || role.length > 80) fail(back, "fields");
  if (quote.length < 12 || quote.length > 500) fail(back, "quote");
  if (!/^\d+$/.test(sortRaw)) fail(back, "sort");
  const data = { name, role, quote, published, sortOrder: Number(sortRaw) };
  if (id) {
    await prisma.testimonial.update({ where: { id }, data });
    await audit(actor.id, "testimonial.update", "Testimonial", id, name);
  } else {
    const created = await prisma.testimonial.create({ data });
    await audit(actor.id, "testimonial.create", "Testimonial", created.id, name);
  }
  revalidatePath("/");
  ok(back, "saved");
}

export async function deleteTestimonialAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (textValue(formData.get("confirm")) !== "yes") fail("/admin/testimonials", "confirm");
  await prisma.testimonial.delete({ where: { id } });
  await audit(actor.id, "testimonial.delete", "Testimonial", id, "Removed.");
  ok("/admin/testimonials", "deleted");
}

export async function savePlanAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const price = textValue(formData.get("price"));
  const period = textValue(formData.get("period"));
  const description = textValue(formData.get("description"));
  const features = textValue(formData.get("features"));
  const sortRaw = textValue(formData.get("sortOrder")) || "0";
  const highlighted = formData.get("highlighted") === "yes";
  const back = "/admin/pricing";
  if (name.length < 2 || name.length > 60) fail(back, "name");
  if (price.length < 1 || price.length > 20) fail(back, "price");
  if (period.length < 2 || period.length > 40) fail(back, "fields");
  if (description.length < 8 || description.length > 240) fail(back, "fields");
  if (features.length < 3 || features.length > 2000) fail(back, "features");
  if (!/^\d+$/.test(sortRaw)) fail(back, "sort");
  const data = { name, price, period, description, features, highlighted, sortOrder: Number(sortRaw) };
  if (id) {
    await prisma.pricingPlan.update({ where: { id }, data });
    await audit(actor.id, "plan.update", "PricingPlan", id, name);
  } else {
    const created = await prisma.pricingPlan.create({ data });
    await audit(actor.id, "plan.create", "PricingPlan", created.id, name);
  }
  revalidatePath("/pricing");
  ok(back, "saved");
}

export async function deletePlanAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (textValue(formData.get("confirm")) !== "yes") fail("/admin/pricing", "confirm");
  await prisma.pricingPlan.delete({ where: { id } });
  await audit(actor.id, "plan.delete", "PricingPlan", id, "Removed.");
  revalidatePath("/pricing");
  ok("/admin/pricing", "deleted");
}

export async function saveMediaAction(formData: FormData) {
  const actor = await requirePermission("media.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const path = textValue(formData.get("path"));
  const mime = textValue(formData.get("mime")) || "image/svg+xml";
  const note = textValue(formData.get("note"));
  const back = "/admin/media";
  if (name.length < 2 || name.length > 80) fail(back, "name");
  if (!path.startsWith("/media/") && !path.startsWith("/uploads/") && !path.startsWith("https://")) {
    fail(back, "path");
  }
  if (mime.length > 80 || note.length > 240) fail(back, "fields");
  const data = { name, path, mime, note };
  if (id) {
    await prisma.mediaAsset.update({ where: { id }, data });
    await audit(actor.id, "media.update", "MediaAsset", id, name);
  } else {
    const created = await prisma.mediaAsset.create({ data });
    await audit(actor.id, "media.create", "MediaAsset", created.id, name);
  }
  ok(back, "saved");
}

export async function deleteMediaAction(formData: FormData) {
  const actor = await requirePermission("media.write");
  const id = textValue(formData.get("id"));
  if (textValue(formData.get("confirm")) !== "yes") fail("/admin/media", "confirm");
  await prisma.mediaAsset.delete({ where: { id } });
  await audit(actor.id, "media.delete", "MediaAsset", id, "Removed.");
  ok("/admin/media", "deleted");
}

export async function deleteMessageAction(formData: FormData) {
  const actor = await requirePermission("messages.read");
  const id = textValue(formData.get("id"));
  if (textValue(formData.get("confirm")) !== "yes") fail("/admin/messages", "confirm");
  await prisma.contactMessage.delete({ where: { id } });
  await audit(actor.id, "message.delete", "ContactMessage", id, "Removed.");
  ok("/admin/messages", "deleted");
}

export async function markAllNotificationsReadAction() {
  const actor = await requirePermission("notifications.read");
  await prisma.notification.updateMany({ where: { read: false }, data: { read: true } });
  await audit(actor.id, "notification.read_all", "Notification", null, "Marked every notification read.");
  ok("/admin/notifications", "notifications-read");
}
