import Link from "next/link";
import { db } from "@/lib/db";
import { setReportStatus, setMessageStatus } from "@/app/actions/admin";
import { StatusBadge } from "@/components/StatusBadge";
import { REPORT_REASONS } from "@/lib/constants";

const dt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

export default async function Page() {
  const [reports, messages] = await Promise.all([
    db.report.findMany({ orderBy: [{ status: "desc" }, { createdAt: "desc" }], take: 100, include: { fundraiser: { select: { id: true, deceasedName: true } } } }),
    db.supportMessage.findMany({ orderBy: { createdAt: "desc" }, take: 60, include: { fundraiser: { select: { id: true, deceasedName: true } } } }),
  ]);
  return (
    <div className="space-y-8">
      <h1 className="h-display text-4xl">Modération</h1>
      <section className="card overflow-x-auto p-6">
        <h2 className="font-serif text-xl">Signalements</h2>
        <table className="table-admin mt-3">
          <thead><tr><th>Date</th><th>Cagnotte</th><th>Motif</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap text-pierre">{dt.format(r.createdAt)}</td>
                <td><Link href={`/admin/cagnottes/${r.fundraiser.id}`} className="text-sauge-700 underline">{r.fundraiser.deceasedName}</Link></td>
                <td><strong>{REPORT_REASONS[r.reason as keyof typeof REPORT_REASONS]}</strong><p className="max-w-md text-pierre">{r.details}</p></td>
                <td><StatusBadge kind="report" status={r.status} /></td>
                <td>
                  <form action={setReportStatus.bind(null, r.id)} className="flex gap-1">
                    {r.status === "OPEN" ? <><button name="status" value="RESOLVED" className="btn-secondary btn-sm">Traité</button><button name="status" value="DISMISSED" className="btn-ghost btn-sm">Classer</button></> : <button name="status" value="OPEN" className="btn-ghost btn-sm">Rouvrir</button>}
                  </form>
                </td>
              </tr>
            ))}
            {!reports.length && <tr><td colSpan={5} className="text-pierre">Aucun signalement.</td></tr>}
          </tbody>
        </table>
      </section>
      <section className="card overflow-x-auto p-6">
        <h2 className="font-serif text-xl">Derniers messages de soutien</h2>
        <table className="table-admin mt-3"><tbody>
          {messages.map((m) => (
            <tr key={m.id}>
              <td className="whitespace-nowrap text-pierre">{dt.format(m.createdAt)}</td>
              <td>{m.fundraiser.deceasedName}</td>
              <td className={m.status === "HIDDEN" ? "text-pierre line-through" : ""}><strong>{m.authorName}</strong> : {m.content}</td>
              <td><form action={setMessageStatus.bind(null, m.id)}><button name="status" value={m.status === "HIDDEN" ? "VISIBLE" : "HIDDEN"} className="btn-ghost btn-sm">{m.status === "HIDDEN" ? "Rétablir" : "Masquer"}</button></form></td>
            </tr>
          ))}
        </tbody></table>
      </section>
    </div>
  );
}
