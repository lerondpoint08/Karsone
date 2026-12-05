import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { totalsOf, availableForPayout } from "@/lib/fundraisers";
import { StatusBadge } from "@/components/StatusBadge";
import { formatEUR, formatRate } from "@/lib/money";
import { requestClosure, requestPayout } from "@/app/actions/fundraisers";
import { EditForm } from "./EditForm";
import { ShareButtons } from "@/components/ShareButtons";
import { SITE_URL } from "@/lib/brand";

const dt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ cree?: string }> }) {
  const { id } = await params;
  const { cree } = await searchParams;
  const user = await requireUser();
  const f = await db.fundraiser.findUnique({ where: { id }, include: { payouts: { orderBy: { createdAt: "desc" } } } });
  if (!f || (f.ownerId !== user.id && user.role !== "ADMIN")) notFound();
  const [t, available, contributions] = await Promise.all([
    totalsOf(f.id),
    availableForPayout(f.id),
    db.contribution.findMany({ where: { fundraiserId: f.id }, orderBy: { createdAt: "desc" }, take: 200 }),
  ]);
  const url = `${SITE_URL}/cagnotte/${f.slug}`;

  return (
    <div className="space-y-8">
      {cree && (
        <div className="rounded-3xl border border-sauge-200 bg-sauge-50 p-6 sm:p-8">
          <p className="font-serif text-2xl text-sauge-800">Merci, votre cagnotte a bien été créée.</p>
          <p className="mt-2 leading-relaxed text-sauge-800/80">Notre équipe la relit avant publication, généralement sous 24 heures. Vous recevrez un e-mail dès qu’elle sera en ligne. Le bénéficiaire recevra ensuite une invitation pour vérifier son identité.</p>
        </div>
      )}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap gap-2"><StatusBadge kind="fundraiser" status={f.status} /><span className="badge bg-sable-100 text-pierre">Bénéficiaire : <StatusBadge kind="verification" status={f.verificationStatus} /></span></div>
          <h2 className="mt-3 font-serif text-3xl">{f.title}</h2>
          <Link href={`/cagnotte/${f.slug}`} className="text-sm text-sauge-700 underline underline-offset-4">{f.status === "ACTIVE" ? "Voir la page publique" : "Aperçu de la page"}</Link>
        </div>
        <a href={`/espace/cagnotte/${f.id}/export`} className="btn-secondary btn-sm">Télécharger les données (CSV)</a>
      </div>
      {f.status === "REJECTED" && f.rejectionReason && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-800">Motif du refus : {f.rejectionReason}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Collecté", formatEUR(t.raisedCents)],
          [`Commission (${formatRate(f.commissionBps)})`, formatEUR(t.commissionCents)],
          ["Net pour le bénéficiaire", formatEUR(t.netCents)],
          ["Disponible au reversement", formatEUR(available)],
        ].map(([l, v]) => (
          <div key={l} className="card p-5"><p className="text-sm text-pierre">{l}</p><p className="mt-1 font-serif text-2xl">{v}</p></div>
        ))}
      </div>

      {f.status === "ACTIVE" && (
        <div className="card p-6"><h3 className="mb-4 font-serif text-xl">Partager</h3><ShareButtons url={url} text={`Cagnotte en mémoire de ${f.deceasedName} :`} /></div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="card overflow-x-auto p-6">
          <h3 className="font-serif text-xl">Contributions ({t.count})</h3>
          <table className="table-admin mt-4">
            <thead><tr><th>Date</th><th>Donateur</th><th>Montant</th><th>Net</th><th>Statut</th></tr></thead>
            <tbody>
              {contributions.map((c) => (
                <tr key={c.id}>
                  <td className="whitespace-nowrap">{dt.format(c.createdAt)}</td>
                  <td>{c.donorName}{c.anonymous && <span className="text-xs text-pierre"> (anonyme en public)</span>}</td>
                  <td>{formatEUR(c.amountCents)}</td>
                  <td>{formatEUR(c.netCents)}</td>
                  <td><StatusBadge kind="contribution" status={c.status} /></td>
                </tr>
              ))}
              {!contributions.length && <tr><td colSpan={5} className="text-pierre">Aucune contribution pour le moment.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="space-y-8">
          <div className="card p-6">
            <h3 className="font-serif text-xl">Reversements</h3>
            <p className="mt-1 text-sm text-pierre">Versés uniquement sur le compte du bénéficiaire vérifié ({f.beneficiaryName}).</p>
            {f.verificationStatus !== "VERIFIED" ? (
              <p className="mt-4 rounded-xl bg-sable-50 p-4 text-sm text-pierre">Le reversement sera possible une fois l’identité du bénéficiaire vérifiée.</p>
            ) : (
              <form action={requestPayout.bind(null, f.id)} className="mt-4">
                <button className="btn-primary btn-sm w-full" disabled={available < 100}>Demander le reversement de {formatEUR(available)}</button>
              </form>
            )}
            <ul className="mt-4 divide-y divide-sable-100 text-sm">
              {f.payouts.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-3"><span>{dt.format(p.createdAt)} · {formatEUR(p.amountCents)}</span><StatusBadge kind="payout" status={p.status} /></li>
              ))}
            </ul>
          </div>

          <div className="card p-6">
            <h3 className="font-serif text-xl">Modifier la présentation</h3>
            <EditForm id={f.id} f={{ title: f.title, story: f.story, purposeDetail: f.purposeDetail }} disabled={["CLOSED", "REJECTED"].includes(f.status)} />
          </div>

          {(f.status === "ACTIVE" || f.status === "PENDING") && (
            <div className="card p-6">
              <h3 className="font-serif text-xl">Clôturer la cagnotte</h3>
              <p className="mt-1 text-sm text-pierre">Les participations seront fermées. Les sommes disponibles restent reversées au bénéficiaire.</p>
              <form action={requestClosure.bind(null, f.id)} className="mt-4"><button className="btn-danger btn-sm">Demander la clôture</button></form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
