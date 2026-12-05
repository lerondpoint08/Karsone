import { db } from "@/lib/db";
import { formatEUR } from "@/lib/money";
import { StatusBadge } from "@/components/StatusBadge";

const dt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

export default async function Page() {
  const list = await db.contribution.findMany({ orderBy: { createdAt: "desc" }, take: 300, include: { fundraiser: { select: { deceasedName: true, slug: true } } } });
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4"><h1 className="h-display text-4xl">Transactions</h1>
        <div className="flex gap-2"><a href="/admin/export/transactions" className="btn-secondary btn-sm">Exporter les transactions</a><a href="/admin/export/commissions" className="btn-secondary btn-sm">Export commissions (compta)</a></div></div>
      <div className="card mt-6 overflow-x-auto p-2">
        <table className="table-admin">
          <thead><tr><th>Date</th><th>Cagnotte</th><th>Donateur</th><th>Montant</th><th>Commission</th><th>Frais</th><th>Net</th><th>Prestataire</th><th>Statut</th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <td className="whitespace-nowrap text-pierre">{dt.format(c.createdAt)}</td><td>{c.fundraiser.deceasedName}</td>
                <td>{c.donorName}<span className="block text-xs text-pierre">{c.donorEmail}</span></td>
                <td>{formatEUR(c.amountCents)}</td><td>{formatEUR(c.commissionCents)}</td><td>{formatEUR(c.paymentFeeCents)}</td><td>{formatEUR(c.netCents)}</td>
                <td className="text-xs text-pierre">{c.provider}<br />{c.providerRef}</td><td><StatusBadge kind="contribution" status={c.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
