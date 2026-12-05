import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { toCsv } from "@/lib/csv";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const f = await db.fundraiser.findUnique({ where: { id } });
  if (!user || !f || (f.ownerId !== user.id && user.role !== "ADMIN")) return new Response("Accès refusé", { status: 403 });
  const rows = await db.contribution.findMany({ where: { fundraiserId: id }, orderBy: { createdAt: "asc" } });
  const csv = toCsv(
    ["date", "donateur", "anonyme_en_public", "montant_eur", "commission_eur", "frais_paiement_eur", "net_eur", "statut"],
    rows.map((c) => [c.createdAt.toISOString(), c.donorName, c.anonymous ? "oui" : "non", c.amountCents / 100, c.commissionCents / 100, c.paymentFeeCents / 100, c.netCents / 100, c.status]),
  );
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="cagnotte-${f.slug}.csv"` } });
}
