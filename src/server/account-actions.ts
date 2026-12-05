"use server";

import bcrypt from "bcryptjs";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/redirects";
import { getSessionUser, requireUser } from "@/server/session";
import { textValue, validateEmail, validatePassword, validatePersonName } from "@/lib/validators";

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();
  const name = textValue(formData.get("name"));
  const phone = textValue(formData.get("phone"));
  const brokerage = textValue(formData.get("brokerage"));
  if (validatePersonName(name)) fail("/profile", "name");
  if (phone.length > 40) fail("/profile", "fields");
  if (brokerage.length > 80) fail("/profile", "fields");
  await prisma.user.update({ where: { id: user.id }, data: { name, phone, brokerage } });
  await audit(user.id, "profile.update", "User", user.id, "Profile saved.");
  ok("/profile", "profile-saved");
}

export async function changePasswordAction(formData: FormData) {
  const user = await requireUser();
  const current = String(formData.get("current") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row || !(await bcrypt.compare(current, row.passwordHash))) fail("/profile", "password-current");
  if (validatePassword(password)) fail("/profile", "password");
  if (password !== confirm) fail("/profile", "password-match");
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  await audit(user.id, "profile.password", "User", user.id, "Password changed.");
  ok("/profile", "password-changed");
}

export async function updateNotifyAction(formData: FormData) {
  const user = await requireUser();
  const notifyOnCopy = formData.get("notifyOnCopy") === "yes";
  await prisma.user.update({ where: { id: user.id }, data: { notifyOnCopy } });
  await audit(user.id, "settings.notify", "User", user.id, notifyOnCopy ? "Copy alerts on." : "Copy alerts off.");
  ok("/settings", "settings-saved");
}

export async function markOwnNotificationsReadAction() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  ok("/notifications", "notifications-read");
}

export async function sendContactAction(formData: FormData) {
  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const subject = textValue(formData.get("subject"));
  const message = textValue(formData.get("message"));
  if (validatePersonName(name)) fail("/contact", "name");
  if (validateEmail(email)) fail("/contact", "email");
  if (subject.length < 3 || subject.length > 120) fail("/contact", "subject");
  if (message.length < 10 || message.length > 4000) fail("/contact", "message");
  const session = await getSessionUser();
  await prisma.contactMessage.create({
    data: { name, email, subject, message, userId: session?.id ?? null },
  });
  await audit(session?.id ?? null, "contact.create", "ContactMessage", null, `${subject} from ${email}.`);
  ok("/contact", "contact-sent");
}
