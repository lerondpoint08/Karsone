import Link from "next/link";
import { db } from "@/lib/db";
import { totalsFor } from "@/lib/fundraisers";
import { FUNDRAISER_STATUS } from "@/lib/constants";
import { StatusBadge } from "@/components/StatusBadge";
import { formatEUR } from "@/lib/money";

export default async function Page({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const { statut } = await searchParams;
  const where = statut && statut in FUNDRAISER_STATUS ? { status: statut } : {};
  const list = await db.fundraiser.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, include: { _count: { select: { reports: { where: { status: "OPEN" } } } } } });
  const totals = await totalsFor(list.map((f) => f.id));
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4"><h1 className="h-display text-4xl">Cagnottes</h1><a href="/admin/export/cagnottes" className="btn-secondary btn-sm">Exporter (CSV)</a></div>
      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/cagnottes" className={`badge px-3 py-1.5 ${!statut ? "bg-sauge-600 text-white" : "bg-white"}`}>Toutes</Link>
        {Object.entries(FUNDRAISER_STATUS).map(([k, l]) => <Link key={k} href={`/admin/cagnottes?statut=${k}`} className={`badge px-3 py-1.5 ${statut === k ? "bg-sauge-600 text-white" : "bg-white"}`}>{l}</Link>)}
      </div>
      <div className="card mt-6 overflow-x-auto p-2">
        <table className="table-admin">
          <thead><tr><th>Cagnotte</th><th>Organisateur</th><th>Statut</th><th>Bénéficiaire</th><th>Collecté</th><th></th></tr></thead>
          <tbody>
            {list.map((f) => (
              <tr key={f.id}>
                <td><span className="font-medium">{f.deceasedName}</span>{f.isDemo && <span className="badge ml-2 bg-sable-100 text-pierre">démo</span>}{f._count.reports > 0 && <span className="badge ml-2 bg-red-50 text-red-700">{f._count.reports} signal.</span>}<span className="block text-xs text-pierre">/{f.slug}</span></td>
                <td>{f.organizerName}<span className="block text-xs text-pierre">{f.organizerEmail}</span></td>
                <td><StatusBadge kind="fundraiser" status={f.status} /></td>
                <td><StatusBadge kind="verification" status={f.verificationStatus} /></td>
                <td className="whitespace-nowrap">{formatEUR(totals.get(f.id)!.raisedCents)}</td>
                <td><Link href={`/admin/cagnottes/${f.id}`} className="btn-secondary btn-sm">Gérer</Link></td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={6} className="text-pierre">Aucune cagnotte.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
