/** Tous les montants sont manipulés en centimes (entiers) pour éviter les erreurs d'arrondi. */

export type FeeSettings = {
  commissionBps: number; // 660 = 6,6 %
  paymentFeeBps: number; // frais de paiement proportionnels estimés
  paymentFeeFixedCents: number; // frais de paiement fixes estimés
};

export type FeeBreakdown = {
  amountCents: number;
  commissionCents: number;
  paymentFeeCents: number;
  netCents: number;
};

export function computeFees(amountCents: number, s: FeeSettings): FeeBreakdown {
  if (!Number.isInteger(amountCents) || amountCents <= 0) throw new Error("Montant invalide");
  const commissionCents = Math.round((amountCents * s.commissionBps) / 10000);
  const paymentFeeCents =
    s.paymentFeeBps === 0 && s.paymentFeeFixedCents === 0
      ? 0
      : Math.round((amountCents * s.paymentFeeBps) / 10000) + s.paymentFeeFixedCents;
  const netCents = Math.max(0, amountCents - commissionCents - paymentFeeCents);
  return { amountCents, commissionCents, paymentFeeCents, netCents };
}

const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const eur0 = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export function formatEUR(cents: number, round = false): string {
  return (round && cents % 100 === 0 ? eur0 : eur).format(cents / 100);
}

export function formatRate(bps: number): string {
  return (bps / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " %";
}

/** "12,50" | "12.5" | "12" -> 1250 ; null si invalide */
export function parseEuroInput(raw: string | null | undefined): number | null {
  if (raw == null) return null;
  const s = String(raw).trim().replace(/\s/g, "").replace("€", "").replace(",", ".");
  if (!s) return null;
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(parseFloat(s) * 100);
}
