"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, sessionCookieOptions, signSession, readSession } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { landingPath, safeNext, textValue, validateEmail, validatePassword, validatePersonName } from "@/lib/validators";

export async function loginAction(formData: FormData) {
  const email = textValue(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") || "");
  const nextPath = safeNext(textValue(formData.get("next")) || "/dashboard");
  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  const matches = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !matches || !user.active) {
    await audit(user?.id ?? null, "auth.login_failed", "User", user?.id ?? null, "Failed sign-in attempt.");
    redirect(`/login?error=credentials&next=${encodeURIComponent(nextPath)}`);
  }

  const token = await signSession({ sub: user.id, email: user.email, role: user.role.name });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  await audit(user.id, "auth.login", "User", user.id, `${user.email} signed in.`);
  redirect(landingPath(user.role.name, nextPath));
}

export async function registerAction(formData: FormData) {
  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  if (validatePersonName(name)) redirect("/register?error=name");
  if (validateEmail(email)) redirect("/register?error=email");
  if (validatePassword(password)) redirect("/register?error=password");
  if (password !== confirm) redirect("/register?error=password-match");

  const role = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!role) redirect("/register?error=fields");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) redirect("/register?error=taken");

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      roleId: role.id,
    },
  });
  const token = await signSession({ sub: user.id, email: user.email, role: "USER" });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  await audit(user.id, "auth.register", "User", user.id, `${email} registered as an agent.`);
  redirect("/dashboard?notice=registered");
}

export async function logoutAction() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  jar.delete(SESSION_COOKIE);
  if (token) {
    const session = await readSession(token);
    if (session) {
      await audit(session.sub, "auth.logout", "User", session.sub, `${session.email} signed out.`);
    }
  }
  redirect("/");
}
