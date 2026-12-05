import { db } from "@/lib/db";
import { formatEUR } from "@/lib/money";
import { updatePayout } from "@/app/actions/admin";
import { StatusBadge } from "@/components/StatusBadge";

const dt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

export default async function Page() {
  const list = await db.payout.findMany({ orderBy: { createdAt: "desc" }, take: 300, include: { fundraiser: { select: { deceasedName: true, beneficiaryName: true, verificationStatus: true } } } });
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4"><h1 className="h-display text-4xl">Reversements</h1><a href="/admin/export/reversements" className="btn-secondary btn-sm">Exporter (CSV)</a></div>
      <p className="mt-3 max-w-2xl text-sm text-pierre">Les reversements sont exécutés par le prestataire de paiement, du portefeuille de la cagnotte vers le compte bancaire du bénéficiaire vérifié. En mode simulation, aucun virement n’est effectué.</p>
      <div className="card mt-6 overflow-x-auto p-2">
        <table className="table-admin">
          <thead><tr><th>Demande</th><th>Cagnotte</th><th>Bénéficiaire</th><th>Montant</th><th>Statut</th><th>Action</th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td className="whitespace-nowrap text-pierre">{dt.format(p.createdAt)}</td><td>{p.fundraiser.deceasedName}</td>
                <td>{p.fundraiser.beneficiaryName} <StatusBadge kind="verification" status={p.fundraiser.verificationStatus} /></td>
                <td>{formatEUR(p.amountCents)}</td><td><StatusBadge kind="payout" status={p.status} />{p.providerRef && <span className="block text-xs text-pierre">{p.providerRef}</span>}</td>
                <td>
                  <form action={updatePayout.bind(null, p.id)} className="flex flex-wrap gap-1">
                    {p.status === "REQUESTED" && <button name="status" value="PROCESSING" className="btn-secondary btn-sm">Lancer</button>}
                    {p.status === "PROCESSING" && <><button name="status" value="PAID" className="btn-secondary btn-sm">Marquer versé</button><button name="status" value="FAILED" className="btn-ghost btn-sm">Échec</button></>}
                  </form>
                </td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={6} className="text-pierre">Aucun reversement.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
