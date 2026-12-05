import Link from "next/link";
import { db } from "@/lib/db";
import { formatEUR, formatRate } from "@/lib/money";
import { getIntSetting } from "@/lib/settings";
import { StatusBadge } from "@/components/StatusBadge";

const dt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

export default async function Page() {
  const [total, active, pending, users, agg, paid, ads, openReports, rate, recent, pendingList] = await Promise.all([
    db.fundraiser.count(),
    db.fundraiser.count({ where: { status: "ACTIVE" } }),
    db.fundraiser.count({ where: { status: "PENDING" } }),
    db.user.count(),
    db.contribution.aggregate({ where: { status: "SUCCEEDED" }, _sum: { amountCents: true, commissionCents: true, netCents: true }, _count: { _all: true } }),
    db.payout.aggregate({ where: { status: "PAID" }, _sum: { amountCents: true } }),
    db.ad.aggregate({ _sum: { impressions: true, clicks: true }, _count: { _all: true } }),
    db.report.count({ where: { status: "OPEN" } }),
    getIntSetting("commission_bps"),
    db.contribution.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { fundraiser: { select: { deceasedName: true } } } }),
    db.fundraiser.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, take: 6 }),
  ]);
  const imp = ads._sum.impressions ?? 0, clk = ads._sum.clicks ?? 0;
  const kpis: [string, string, string?][] = [
    ["Cagnottes au total", String(total)],
    ["Cagnottes actives", String(active)],
    ["En attente de validation", String(pending), pending ? "/admin/cagnottes?statut=PENDING" : undefined],
    ["Utilisateurs", String(users)],
    ["Total collecté", formatEUR(agg._sum.amountCents ?? 0)],
    [`Commissions générées`, formatEUR(agg._sum.commissionCents ?? 0)],
    ["Net bénéficiaires", formatEUR(agg._sum.netCents ?? 0)],
    ["Reversé", formatEUR(paid._sum.amountCents ?? 0)],
    ["Contributions confirmées", String(agg._count._all)],
    ["Signalements ouverts", String(openReports), openReports ? "/admin/moderation" : undefined],
    ["Impressions publicitaires", imp.toLocaleString("fr-FR")],
    ["Clics publicitaires", `${clk} (${imp ? ((clk / imp) * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) : "0"} %)`],
  ];
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="h-display text-4xl">Vue d’ensemble</h1>
        <p className="text-sm text-pierre">Commission actuelle : <strong className="text-encre">{formatRate(rate)}</strong></p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {kpis.map(([l, v, href]) => {
          const inner = <><p className="text-[13px] text-pierre">{l}</p><p className="mt-1 font-serif text-2xl sm:text-3xl">{v}</p></>;
          return href ? <Link key={l} href={href} className="card p-5 ring-2 ring-ambre-400/40">{inner}</Link> : <div key={l} className="card p-5">{inner}</div>;
        })}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <div className="flex items-center justify-between"><h2 className="font-serif text-xl">À valider</h2><Link href="/admin/cagnottes?statut=PENDING" className="text-sm text-sauge-700">Tout voir</Link></div>
          <ul className="mt-4 divide-y divide-sable-100">
            {pendingList.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-3 py-3">
                <span><span className="font-medium">{f.deceasedName}</span><span className="block text-xs text-pierre">par {f.organizerName} · {dt.format(f.createdAt)}</span></span>
                <Link href={`/admin/cagnottes/${f.id}`} className="btn-secondary btn-sm">Examiner</Link>
              </li>
            ))}
            {!pendingList.length && <li className="py-3 text-sm text-pierre">Aucune cagnotte en attente.</li>}
          </ul>
        </section>
        <section className="card overflow-x-auto p-6">
          <div className="flex items-center justify-between"><h2 className="font-serif text-xl">Dernières transactions</h2><Link href="/admin/transactions" className="text-sm text-sauge-700">Historique</Link></div>
          <table className="table-admin mt-3"><tbody>
            {recent.map((c) => (
              <tr key={c.id}><td className="whitespace-nowrap text-pierre">{dt.format(c.createdAt)}</td><td>{c.fundraiser.deceasedName}</td><td>{formatEUR(c.amountCents)}</td><td><StatusBadge kind="contribution" status={c.status} /></td></tr>
            ))}
          </tbody></table>
        </section>
      </div>
    </div>
  );
}
