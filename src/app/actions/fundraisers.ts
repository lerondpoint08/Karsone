"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser, getCurrentUser } from "@/lib/session";
import { saveImage } from "@/lib/uploads";
import { slugify } from "@/lib/slug";
import { uniqueSlug, availableForPayout, isAcceptingContributions } from "@/lib/fundraisers";
import { getIntSetting, getFeeSettings } from "@/lib/settings";
import { computeFees, parseEuroInput, formatEUR } from "@/lib/money";
import { PURPOSES, REPORT_REASONS } from "@/lib/constants";
import { audit } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { getPaymentProvider } from "@/lib/payments";
import { SITE_URL } from "@/lib/brand";
import type { FormState } from "./auth";

const str = (min: number, max: number, msg: string) => z.string().trim().min(min, msg).max(max, `Texte trop long (${max} caractères max).`);
const phone = z.string().trim().regex(/^\+?[0-9 .()-]{8,20}$/, "Numéro de téléphone invalide.");

const fundraiserSchema = z.object({
  deceasedName: str(2, 100, "Indiquez le nom de la personne disparue."),
  title: str(5, 120, "Donnez un titre à la cagnotte (5 caractères minimum)."),
  story: str(40, 5000, "Le texte de présentation doit faire au moins 40 caractères."),
  purpose: z.enum(Object.keys(PURPOSES) as [string, ...string[]], { error: "Choisissez la raison principale de la collecte." }),
  purposeDetail: str(10, 1000, "Expliquez en quelques mots à quoi serviront les fonds."),
  organizerName: str(2, 100, "Indiquez le nom de l’organisateur."),
  organizerEmail: z.string().trim().toLowerCase().email("E-mail de l’organisateur invalide."),
  organizerPhone: phone,
  organizerRelation: str(2, 80, "Précisez votre lien avec la personne disparue ou sa famille."),
  beneficiaryName: str(2, 100, "Indiquez le nom du bénéficiaire."),
  beneficiaryRelation: str(2, 80, "Précisez le lien du bénéficiaire avec la personne disparue."),
  beneficiaryEmail: z.string().trim().toLowerCase().email("E-mail du bénéficiaire invalide."),
  beneficiaryPhone: z.union([z.literal(""), phone]).optional(),
  beneficiaryCountry: z.string().trim().length(2).default("FR"),
});

function pickFields(fd: FormData) {
  const o: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string") o[k] = v;
  return o;
}

export async function createFundraiser(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/creer");
  const fields = pickFields(fd);
  if (!rateLimit(`create:${user.id}`, 5, 60 * 60 * 1000)) return { error: "Vous avez créé plusieurs cagnottes récemment. Réessayez plus tard.", fields };
  const parsed = fundraiserSchema.safeParse(fields);
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };
  if (fd.get("honor") !== "on") return { error: "Merci de cocher la déclaration sur l’honneur.", fields };
  if (fd.get("beneficiaryConsent") !== "on") return { error: "Le bénéficiaire doit avoir donné son accord.", fields };

  let goalCents: number | null = null;
  if (fields.goal?.trim()) {
    goalCents = parseEuroInput(fields.goal);
    if (!goalCents || goalCents < 5000 || goalCents > 100_000_00) return { error: "L’objectif doit être compris entre 50 € et 100 000 €.", fields };
  }
  let endDate: Date | null = null;
  if (fields.endDate?.trim()) {
    endDate = new Date(fields.endDate + "T23:59:59");
    if (isNaN(endDate.getTime()) || endDate.getTime() < Date.now() + 24 * 3600 * 1000) return { error: "La date de fin doit être postérieure à demain.", fields };
    if (endDate.getTime() > Date.now() + 366 * 24 * 3600 * 1000) return { error: "La date de fin ne peut pas dépasser un an.", fields };
  }
  let deceasedDeathDate: Date | null = null;
  if (fields.deceasedDeathDate?.trim()) {
    deceasedDeathDate = new Date(fields.deceasedDeathDate);
    if (isNaN(deceasedDeathDate.getTime()) || deceasedDeathDate.getTime() > Date.now()) return { error: "Date de décès invalide.", fields };
  }
  const img = await saveImage(fd.get("photo") as File | null);
  if (img.error) return { error: img.error, fields };

  const base = slugify(fields.slugHint?.trim() || parsed.data.deceasedName);
  const slug = await uniqueSlug(base);
  const d = parsed.data;
  const f = await db.fundraiser.create({
    data: {
      slug,
      deceasedName: d.deceasedName,
      deceasedDeathDate,
      photoPath: img.path ?? null,
      title: d.title,
      story: d.story,
      purpose: d.purpose,
      purposeDetail: d.purposeDetail,
      goalCents,
      endDate,
      commissionBps: await getIntSetting("commission_bps"),
      organizerName: d.organizerName,
      organizerEmail: d.organizerEmail,
      organizerPhone: d.organizerPhone,
      organizerRelation: d.organizerRelation,
      beneficiaryName: d.beneficiaryName,
      beneficiaryRelation: d.beneficiaryRelation,
      beneficiaryEmail: d.beneficiaryEmail,
      beneficiaryPhone: d.beneficiaryPhone || null,
      beneficiaryCountry: d.beneficiaryCountry,
      honorDeclarationAt: new Date(),
      verificationStatus: "PENDING",
      status: "PENDING",
      ownerId: user.id,
    },
  });
  await audit(user.id, "fundraiser.create", { type: "fundraiser", id: f.id }, { slug });
  redirect(`/espace/cagnotte/${f.id}?cree=1`);
}

async function ownFundraiser(id: string) {
  const user = await requireUser();
  const f = await db.fundraiser.findUnique({ where: { id } });
  if (!f || (f.ownerId !== user.id && user.role !== "ADMIN")) throw new Error("Accès refusé");
  return { user, f };
}

const editSchema = z.object({
  title: fundraiserSchema.shape.title,
  story: fundraiserSchema.shape.story,
  purposeDetail: fundraiserSchema.shape.purposeDetail,
});

export async function updateFundraiser(id: string, _: FormState, fd: FormData): Promise<FormState> {
  const { user, f } = await ownFundraiser(id);
  if (["CLOSED", "REJECTED"].includes(f.status)) return { error: "Cette cagnotte ne peut plus être modifiée." };
  const fields = pickFields(fd);
  const parsed = editSchema.safeParse(fields);
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };
  const img = await saveImage(fd.get("photo") as File | null);
  if (img.error) return { error: img.error, fields };
  await db.fundraiser.update({
    where: { id },
    data: { ...parsed.data, ...(img.path ? { photoPath: img.path } : {}), ...(fd.get("removePhoto") === "on" ? { photoPath: null } : {}) },
  });
  await audit(user.id, "fundraiser.update", { type: "fundraiser", id });
  revalidatePath(`/cagnotte/${f.slug}`);
  return { ok: "Modifications enregistrées." };
}

export async function requestClosure(id: string) {
  const { user, f } = await ownFundraiser(id);
  if (f.status === "ACTIVE" || f.status === "PENDING") {
    await db.fundraiser.update({ where: { id }, data: { status: "CLOSURE_REQUESTED" } });
    await audit(user.id, "fundraiser.closure_request", { type: "fundraiser", id });
  }
  revalidatePath(`/espace/cagnotte/${id}`);
}

export async function requestPayout(id: string): Promise<void> {
  const { user, f } = await ownFundraiser(id);
  if (f.verificationStatus !== "VERIFIED") return;
  const available = await availableForPayout(id);
  if (available < 100) return;
  const p = await db.payout.create({ data: { fundraiserId: id, amountCents: available, status: "REQUESTED" } });
  await audit(user.id, "payout.request", { type: "payout", id: p.id }, { amount: available });
  revalidatePath(`/espace/cagnotte/${id}`);
}

export async function postSupportMessage(fundraiserId: string, _: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`msg:${ip}`, 5, 10 * 60 * 1000)) return { error: "Merci de patienter quelques minutes avant un nouveau message." };
  if (fd.get("website")) return { ok: "Merci pour votre message." }; // pot de miel anti-robots
  const authorName = String(fd.get("authorName") ?? "").trim();
  const content = String(fd.get("content") ?? "").trim();
  if (authorName.length < 2 || authorName.length > 80) return { error: "Indiquez votre nom (2 à 80 caractères)." };
  if (content.length < 3 || content.length > 1000) return { error: "Votre message doit faire entre 3 et 1 000 caractères." };
  if (/https?:\/\//i.test(content)) return { error: "Les liens ne sont pas autorisés dans les messages." };
  const f = await db.fundraiser.findUnique({ where: { id: fundraiserId } });
  if (!f || f.status !== "ACTIVE") return { error: "Cette cagnotte n’accepte plus de messages." };
  await db.supportMessage.create({ data: { fundraiserId, authorName, content } });
  revalidatePath(`/cagnotte/${f.slug}`);
  return { ok: "Merci, votre message a été publié." };
}

export async function reportFundraiser(fundraiserId: string, _: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`report:${ip}`, 5, 60 * 60 * 1000)) return { error: "Trop de signalements envoyés. Réessayez plus tard." };
  const reason = String(fd.get("reason") ?? "");
  const details = String(fd.get("details") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim();
  if (!(reason in REPORT_REASONS)) return { error: "Choisissez un motif." };
  if (details.length < 10 || details.length > 2000) return { error: "Décrivez le problème en quelques mots (10 caractères minimum)." };
  if (email && !z.string().email().safeParse(email).success) return { error: "E-mail invalide." };
  await db.report.create({ data: { fundraiserId, reason, details, reporterEmail: email || null } });
  await audit(null, "report.create", { type: "fundraiser", id: fundraiserId }, { reason });
  return { ok: "Merci. Votre signalement a été transmis à notre équipe de modération, qui l’examinera rapidement." };
}

/** Étape 1 du don : enregistre l'intention de paiement, puis redirige vers la page de paiement du prestataire. */
export async function startContribution(fundraiserId: string, _: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  const fields = pickFields(fd);
  if (!rateLimit(`contrib:${ip}`, 10, 10 * 60 * 1000)) return { error: "Trop de tentatives. Réessayez dans quelques minutes.", fields };
  const f = await db.fundraiser.findUnique({ where: { id: fundraiserId } });
  if (!f || !isAcceptingContributions(f)) return { error: "Cette cagnotte n’accepte plus de participations.", fields };
  const amount = parseEuroInput(fields.amount);
  const min = await getIntSetting("min_contribution_cents");
  const max = await getIntSetting("max_contribution_cents");
  if (!amount || amount < min || amount > max) return { error: `Le montant doit être compris entre ${formatEUR(min)} et ${formatEUR(max)}.`, fields };
  const donorName = (fields.donorName ?? "").trim();
  const donorEmail = (fields.donorEmail ?? "").trim().toLowerCase();
  if (donorName.length < 2 || donorName.length > 80) return { error: "Indiquez votre nom.", fields };
  if (!z.string().email().safeParse(donorEmail).success) return { error: "Adresse e-mail invalide (pour vous envoyer la confirmation).", fields };
  if (fd.get("accept") !== "on") return { error: "Merci de confirmer avoir pris connaissance du détail des frais.", fields };
  const message = (fields.message ?? "").trim();
  if (message.length > 1000 || /https?:\/\//i.test(message)) return { error: "Message trop long ou contenant un lien.", fields };

  const fees = computeFees(amount, await getFeeSettings(f.commissionBps));
  const provider = getPaymentProvider();
  const c = await db.contribution.create({
    data: {
      fundraiserId,
      amountCents: fees.amountCents,
      commissionCents: fees.commissionCents,
      paymentFeeCents: fees.paymentFeeCents,
      netCents: fees.netCents,
      commissionBps: f.commissionBps,
      donorName,
      donorEmail,
      anonymous: fd.get("anonymous") === "on",
      hideAmount: fd.get("hideAmount") === "on",
      message: message || null,
      provider: provider.name,
    },
  });
  const session = await provider.createCheckout({
    contributionId: c.id,
    amountCents: fees.amountCents,
    fundraiserId,
    beneficiaryPspRef: f.pspUserRef,
    donorEmail,
    returnUrl: `${SITE_URL}/cagnotte/${f.slug}/merci?c=${c.id}`,
  });
  await db.contribution.update({ where: { id: c.id }, data: { providerRef: session.providerRef } });
  redirect(session.redirectUrl);
}

/**
 * Confirmation du paiement. En production, ce traitement est déclenché par le webhook signé du prestataire
 * (voir src/app/api/webhooks/payments/route.ts), jamais par le navigateur du donateur.
 */
export async function settleContribution(contributionId: string, success: boolean) {
  const c = await db.contribution.findUnique({ where: { id: contributionId }, include: { fundraiser: true } });
  if (!c || c.status !== "PENDING") return c;
  const updated = await db.contribution.update({
    where: { id: c.id },
    data: { status: success ? "SUCCEEDED" : "FAILED", paidAt: success ? new Date() : null },
  });
  if (success && c.message)
    await db.supportMessage.create({
      data: { fundraiserId: c.fundraiserId, authorName: c.anonymous ? "Anonyme" : c.donorName, content: c.message },
    });
  await audit(null, success ? "contribution.succeeded" : "contribution.failed", { type: "contribution", id: c.id }, { amount: c.amountCents });
  revalidatePath(`/cagnotte/${c.fundraiser.slug}`);
  return updated;
}

/** Action de la page de paiement simulée (mode test uniquement). */
export async function simulatePayment(contributionId: string, fd: FormData) {
  if (process.env.PAYMENTS_MODE === "live") throw new Error("Simulation indisponible en mode réel");
  const success = fd.get("outcome") === "success";
  const c = await settleContribution(contributionId, success);
  if (!c) redirect("/");
  const f = await db.fundraiser.findUnique({ where: { id: c.fundraiserId } });
  redirect(success ? `/cagnotte/${f!.slug}/merci?c=${c.id}` : `/cagnotte/${f!.slug}/participer?echec=1`);
}

export async function currentUserOrNull() {
  return getCurrentUser();
}
