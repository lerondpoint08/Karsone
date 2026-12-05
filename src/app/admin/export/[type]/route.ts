import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { toCsv } from "@/lib/csv";
import { audit } from "@/lib/audit";

export async function GET(_: Request, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const u = await getCurrentUser();
  if (!u || u.role !== "ADMIN") return new Response("Accès refusé", { status: 403 });
  let csv: string;
  if (type === "transactions" || type === "commissions") {
    const rows = await db.contribution.findMany({ where: type === "commissions" ? { status: "SUCCEEDED" } : {}, orderBy: { createdAt: "asc" }, include: { fundraiser: { select: { slug: true } } } });
    csv = toCsv(
      ["date", "date_paiement", "reference", "cagnotte", "montant_eur", "taux_commission_pct", "commission_eur", "frais_paiement_eur", "net_beneficiaire_eur", "prestataire", "ref_prestataire", "statut"],
      rows.map((c) => [c.createdAt.toISOString(), c.paidAt?.toISOString(), c.id, c.fundraiser.slug, c.amountCents / 100, c.commissionBps / 100, c.commissionCents / 100, c.paymentFeeCents / 100, c.netCents / 100, c.provider, c.providerRef, c.status]),
    );
  } else if (type === "reversements") {
    const rows = await db.payout.findMany({ orderBy: { createdAt: "asc" }, include: { fundraiser: { select: { slug: true, beneficiaryName: true } } } });
    csv = toCsv(["date_demande", "date_versement", "reference", "cagnotte", "beneficiaire", "montant_eur", "statut", "ref_prestataire"],
      rows.map((p) => [p.createdAt.toISOString(), p.paidAt?.toISOString(), p.id, p.fundraiser.slug, p.fundraiser.beneficiaryName, p.amountCents / 100, p.status, p.providerRef]));
  } else if (type === "cagnottes") {
    const rows = await db.fundraiser.findMany({ orderBy: { createdAt: "asc" } });
    csv = toCsv(["creation", "publication", "slug", "defunt", "statut", "verification", "organisateur", "beneficiaire", "objectif_eur", "taux_commission_pct"],
      rows.map((f) => [f.createdAt.toISOString(), f.publishedAt?.toISOString(), f.slug, f.deceasedName, f.status, f.verificationStatus, f.organizerName, f.beneficiaryName, f.goalCents ? f.goalCents / 100 : null, f.commissionBps / 100]));
  } else return new Response("Export inconnu", { status: 404 });
  await audit(u.id, "admin.export", { type: "export", id: type });
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${type}-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
