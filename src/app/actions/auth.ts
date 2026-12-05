"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword, passwordProblem } from "@/lib/password";
import { createSession, destroySession } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { audit } from "@/lib/audit";

export type FormState = { error?: string; ok?: string; fields?: Record<string, string> } | undefined;

function safeNext(n: FormDataEntryValue | null) {
  const s = typeof n === "string" ? n : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/espace";
}

const signupSchema = z.object({
  name: z.string().trim().min(2, "Indiquez votre nom.").max(80),
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide.").max(160),
  password: z.string(),
  terms: z.literal("on", { error: "Vous devez accepter les CGU et la politique de confidentialité." }),
});

export async function signup(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`signup:${ip}`, 5, 60 * 60 * 1000)) return { error: "Trop de tentatives. Réessayez plus tard." };
  const parsed = signupSchema.safeParse(Object.fromEntries(fd));
  const fields = { name: String(fd.get("name") ?? ""), email: String(fd.get("email") ?? "") };
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };
  const pwErr = passwordProblem(parsed.data.password);
  if (pwErr) return { error: pwErr, fields };
  const exists = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) return { error: "Un compte existe déjà avec cette adresse. Connectez-vous.", fields };
  const user = await db.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: await hashPassword(parsed.data.password),
      termsAcceptedAt: new Date(),
      marketingConsent: fd.get("marketing") === "on",
    },
  });
  await audit(user.id, "user.signup", { type: "user", id: user.id });
  await createSession(user.id, user.sessionVersion);
  redirect(safeNext(fd.get("suite")));
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const fields = { email };
  if (!rateLimit(`login:${ip}`, 20, 15 * 60 * 1000)) return { error: "Trop de tentatives. Réessayez dans quelques minutes.", fields };
  const generic = { error: "E-mail ou mot de passe incorrect.", fields };
  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    await verifyPassword(password, "$2a$12$abcdefghijklmnopqrstuuJ4hNq0xZ8Qz8i8bN0z1qY2b7oVZ5bzC"); // temps constant
    return generic;
  }
  if (user.lockedUntil && user.lockedUntil > new Date())
    return { error: "Compte temporairement verrouillé après plusieurs échecs. Réessayez dans 15 minutes.", fields };
  if (!(await verifyPassword(password, user.passwordHash))) {
    const failed = user.failedLogins + 1;
    await db.user.update({
      where: { id: user.id },
      data: { failedLogins: failed >= 5 ? 0 : failed, lockedUntil: failed >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null },
    });
    if (failed >= 5) await audit(user.id, "user.locked", { type: "user", id: user.id });
    return generic;
  }
  if (user.status !== "ACTIVE") return { error: "Ce compte est suspendu. Contactez-nous.", fields };
  await db.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() } });
  if (user.role === "ADMIN") await audit(user.id, "admin.login", { type: "user", id: user.id });
  await createSession(user.id, user.sessionVersion);
  redirect(user.role === "ADMIN" && !fd.get("suite") ? "/admin" : safeNext(fd.get("suite")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}
