import { db } from "./db";

export const PUBLIC_STATUSES = ["ACTIVE", "CLOSURE_REQUESTED", "CLOSED"];

export type Totals = { raisedCents: number; netCents: number; commissionCents: number; feeCents: number; count: number };

export async function totalsFor(fundraiserIds: string[]): Promise<Map<string, Totals>> {
  const rows = await db.contribution.groupBy({
    by: ["fundraiserId"],
    where: { fundraiserId: { in: fundraiserIds }, status: "SUCCEEDED" },
    _sum: { amountCents: true, netCents: true, commissionCents: true, paymentFeeCents: true },
    _count: { _all: true },
  });
  const m = new Map<string, Totals>();
  for (const id of fundraiserIds) m.set(id, { raisedCents: 0, netCents: 0, commissionCents: 0, feeCents: 0, count: 0 });
  for (const r of rows)
    m.set(r.fundraiserId, {
      raisedCents: r._sum.amountCents ?? 0,
      netCents: r._sum.netCents ?? 0,
      commissionCents: r._sum.commissionCents ?? 0,
      feeCents: r._sum.paymentFeeCents ?? 0,
      count: r._count._all,
    });
  return m;
}

export async function totalsOf(id: string): Promise<Totals> {
  return (await totalsFor([id])).get(id)!;
}

/** Montant disponible pour un reversement = net collecté - reversements non échoués */
export async function availableForPayout(id: string): Promise<number> {
  const t = await totalsOf(id);
  const p = await db.payout.aggregate({
    where: { fundraiserId: id, status: { in: ["REQUESTED", "PROCESSING", "PAID"] } },
    _sum: { amountCents: true },
  });
  return Math.max(0, t.netCents - (p._sum.amountCents ?? 0));
}

export function isAcceptingContributions(f: { status: string; endDate: Date | null }) {
  return f.status === "ACTIVE" && (!f.endDate || f.endDate.getTime() > Date.now());
}

export async function uniqueSlug(base: string): Promise<string> {
  let slug = base;
  for (let i = 2; await db.fundraiser.findUnique({ where: { slug } }); i++) slug = `${base}-${i}`;
  return slug;
}
