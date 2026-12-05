"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { audit } from "@/lib/audit";
import { setSetting } from "@/lib/settings";
import { saveImage } from "@/lib/uploads";
import { getPaymentProvider } from "@/lib/payments";
import { AD_PLACEMENTS } from "@/lib/constants";
import type { FormState } from "./auth";

const TRANSITIONS: Record<string, { to: string; from: string[] }> = {
  approve: { to: "ACTIVE", from: ["PENDING", "SUSPENDED"] },
  reject: { to: "REJECTED", from: ["PENDING"] },
  suspend: { to: "SUSPENDED", from: ["ACTIVE", "CLOSURE_REQUESTED"] },
  close: { to: "CLOSED", from: ["ACTIVE", "CLOSURE_REQUESTED", "SUSPENDED"] },
};

export async function moderateFundraiser(id: string, fd: FormData) {
  const admin = await requireAdmin();
  const op = String(fd.get("op"));
  const t = TRANSITIONS[op];
  const f = await db.fundraiser.findUnique({ where: { id } });
  if (!t || !f || !t.from.includes(f.status)) return;
  const reason = String(fd.get("reason") ?? "").trim().slice(0, 500) || null;
  await db.fundraiser.update({
    where: { id },
    data: {
      status: t.to,
      ...(op === "approve" && !f.publishedAt ? { publishedAt: new Date() } : {}),
      ...(op === "reject" ? { rejectionReason: reason ?? "Informations insuffisantes" } : {}),
      ...(op === "close" ? { closedAt: new Date() } : {}),
      ...(reason ? { moderationNote: reason } : {}),
    },
  });
  await audit(admin.id, `fundraiser.${op}`, { type: "fundraiser", id }, { from: f.status, to: t.to, reason });
  revalidatePath("/admin", "layout");
  revalidatePath(`/cagnotte/${f.slug}`);
}

export async function setVerification(id: string, fd: FormData) {
  const admin = await requireAdmin();
  const status = String(fd.get("status"));
  if (!["PENDING", "VERIFIED", "REJECTED"].includes(status)) return;
  await db.fundraiser.update({ where: { id }, data: { verificationStatus: status, ...(status === "VERIFIED" ? { pspUserRef: `sim_user_${id.slice(-8)}` } : {}) } });
  await audit(admin.id, "fundraiser.verification", { type: "fundraiser", id }, { status });
  revalidatePath("/admin", "layout");
}

export async function toggleFeatured(id: string) {
  const admin = await requireAdmin();
  const f = await db.fundraiser.findUniqueOrThrow({ where: { id } });
  await db.fundraiser.update({ where: { id }, data: { featured: !f.featured } });
  await audit(admin.id, "fundraiser.featured", { type: "fundraiser", id }, { featured: !f.featured });
  revalidatePath("/admin", "layout");
}

export async function setMessageStatus(id: string, fd: FormData) {
  const admin = await requireAdmin();
  const status = fd.get("status") === "HIDDEN" ? "HIDDEN" : "VISIBLE";
  await db.supportMessage.update({ where: { id }, data: { status } });
  await audit(admin.id, "message.moderate", { type: "message", id }, { status });
  revalidatePath("/admin", "layout");
}

export async function setReportStatus(id: string, fd: FormData) {
  const admin = await requireAdmin();
  const status = String(fd.get("status"));
  if (!["OPEN", "RESOLVED", "DISMISSED"].includes(status)) return;
  await db.report.update({ where: { id }, data: { status } });
  await audit(admin.id, "report.update", { type: "report", id }, { status });
  revalidatePath("/admin", "layout");
}

export async function setUserStatus(id: string, fd: FormData) {
  const admin = await requireAdmin();
  if (id === admin.id) return;
  const status = fd.get("status") === "SUSPENDED" ? "SUSPENDED" : "ACTIVE";
  // incrémenter sessionVersion révoque immédiatement toutes les sessions ouvertes
  await db.user.update({ where: { id }, data: { status, sessionVersion: { increment: 1 } } });
  await audit(admin.id, "user.status", { type: "user", id }, { status });
  revalidatePath("/admin/utilisateurs");
}

export async function updatePayout(id: string, fd: FormData) {
  const admin = await requireAdmin();
  const status = String(fd.get("status"));
  const p = await db.payout.findUnique({ where: { id }, include: { fundraiser: true } });
  if (!p || !["PROCESSING", "PAID", "FAILED"].includes(status)) return;
  let providerRef = p.providerRef;
  if (status === "PROCESSING" && !providerRef) {
    providerRef = (await getPaymentProvider().requestPayout({ payoutId: p.id, amountCents: p.amountCents, beneficiaryPspRef: p.fundraiser.pspUserRef })).providerRef;
  }
  await db.payout.update({ where: { id }, data: { status, providerRef, ...(status === "PAID" ? { paidAt: new Date() } : {}) } });
  await audit(admin.id, "payout.update", { type: "payout", id }, { status, amount: p.amountCents });
  revalidatePath("/admin/reversements");
}

export async function updateSettings(_: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const pct = parseFloat(String(fd.get("commission")).replace(",", "."));
  const feePct = parseFloat(String(fd.get("paymentFeePct") || "0").replace(",", "."));
  const feeFixed = parseFloat(String(fd.get("paymentFeeFixed") || "0").replace(",", "."));
  const min = parseFloat(String(fd.get("min")).replace(",", "."));
  const max = parseFloat(String(fd.get("max")).replace(",", "."));
  if (!(pct >= 0 && pct <= 20)) return { error: "La commission doit être comprise entre 0 et 20 %." };
  if (!(feePct >= 0 && feePct <= 10) || !(feeFixed >= 0 && feeFixed <= 5)) return { error: "Frais de paiement invalides." };
  if (!(min >= 1 && max > min && max <= 100000)) return { error: "Montants minimum / maximum invalides." };
  const values = {
    commission_bps: String(Math.round(pct * 100)),
    payment_fee_bps: String(Math.round(feePct * 100)),
    payment_fee_fixed_cents: String(Math.round(feeFixed * 100)),
    min_contribution_cents: String(Math.round(min * 100)),
    max_contribution_cents: String(Math.round(max * 100)),
  } as const;
  for (const [k, v] of Object.entries(values)) await setSetting(k as keyof typeof values, v);
  if (fd.get("applyToActive") === "on") {
    await db.fundraiser.updateMany({ where: { status: { in: ["PENDING", "ACTIVE"] } }, data: { commissionBps: Number(values.commission_bps) } });
  }
  await audit(admin.id, "settings.update", undefined, { ...values, applyToActive: fd.get("applyToActive") === "on" });
  revalidatePath("/", "layout");
  return { ok: "Paramètres enregistrés." };
}

export async function saveAd(id: string | null, _: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const title = String(fd.get("title") ?? "").trim();
  const advertiser = String(fd.get("advertiser") ?? "").trim();
  const linkUrl = String(fd.get("linkUrl") ?? "").trim();
  const placement = String(fd.get("placement") ?? "");
  const startsAt = new Date(String(fd.get("startsAt")) + "T00:00:00");
  const endsAt = new Date(String(fd.get("endsAt")) + "T23:59:59");
  if (title.length < 3 || title.length > 140) return { error: "Titre : 3 à 140 caractères." };
  if (advertiser.length < 2) return { error: "Indiquez l’annonceur." };
  if (!/^https:\/\/[^\s]+$/.test(linkUrl)) return { error: "Le lien doit commencer par https://" };
  if (!(placement in AD_PLACEMENTS)) return { error: "Emplacement invalide." };
  if (isNaN(startsAt.getTime()) || isNaN(endsAt.getTime()) || endsAt < startsAt) return { error: "Dates de diffusion invalides." };
  const img = await saveImage(fd.get("image") as File | null);
  if (img.error) return { error: img.error };
  const data = { title, advertiser, linkUrl, placement, startsAt, endsAt, active: fd.get("active") === "on", ...(img.path ? { imagePath: img.path } : {}) };
  const ad = id ? await db.ad.update({ where: { id }, data }) : await db.ad.create({ data });
  await audit(admin.id, id ? "ad.update" : "ad.create", { type: "ad", id: ad.id }, { title, placement });
  revalidatePath("/", "layout");
  redirect("/admin/publicites");
}

export async function toggleAd(id: string) {
  const admin = await requireAdmin();
  const ad = await db.ad.findUniqueOrThrow({ where: { id } });
  await db.ad.update({ where: { id }, data: { active: !ad.active } });
  await audit(admin.id, "ad.toggle", { type: "ad", id }, { active: !ad.active });
  revalidatePath("/admin/publicites");
}

export async function deleteAd(id: string) {
  const admin = await requireAdmin();
  await db.ad.delete({ where: { id } });
  await audit(admin.id, "ad.delete", { type: "ad", id });
  revalidatePath("/admin/publicites");
}
