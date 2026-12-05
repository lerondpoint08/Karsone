import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { totalsOf } from "@/lib/fundraisers";
import { moderateFundraiser, setVerification, toggleFeatured, setMessageStatus } from "@/app/actions/admin";
import { StatusBadge } from "@/components/StatusBadge";
import { Portrait } from "@/components/Portrait";
import { formatEUR, formatRate } from "@/lib/money";
import { PURPOSES, REPORT_REASONS, type Purpose } from "@/lib/constants";

const dt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const f = await db.fundraiser.findUnique({ where: { id }, include: { owner: true, reports: { orderBy: { createdAt: "desc" } }, messages: { orderBy: { createdAt: "desc" } } } });
  if (!f) notFound();
  const t = await totalsOf(f.id);
  const logs = await db.auditLog.findMany({ where: { targetId: f.id }, orderBy: { createdAt: "desc" }, take: 20, include: { actor: { select: { name: true } } } });
  const mod = moderateFundraiser.bind(null, f.id);
  const ver = setVerification.bind(null, f.id);
  const Row = ({ l, v }: { l: string; v: React.ReactNode }) => <div className="grid grid-cols-[150px_1fr] gap-3 py-1.5 text-sm"><dt className="text-pierre">{l}</dt><dd>{v}</dd></div>;

  return (
    <div className="space-y-6">
      <Link href="/admin/cagnottes" className="text-sm text-pierre">← Cagnottes</Link>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <Portrait name={f.deceasedName} photoPath={f.photoPath} className="h-24 w-24 flex-none" rounded="rounded-2xl" />
        <div className="flex-1">
          <div className="flex flex-wrap gap-2"><StatusBadge kind="fundraiser" status={f.status} /><StatusBadge kind="verification" status={f.verificationStatus} />{f.featured && <span className="badge bg-ambre-400/15 text-ambre-600">Mise en avant</span>}</div>
          <h1 className="mt-2 font-serif text-3xl">{f.title}</h1>
          <Link href={`/cagnotte/${f.slug}`} className="text-sm text-sauge-700 underline" target="_blank">/cagnotte/{f.slug}</Link>
        </div>
        <div className="text-right"><p className="font-serif text-3xl">{formatEUR(t.raisedCents)}</p><p className="text-sm text-pierre">{t.count} contributions · commission {formatRate(f.commissionBps)}</p></div>
      </div>

      <div className="card p-6">
        <h2 className="font-serif text-xl">Décision de modération</h2>
        <form action={mod} className="mt-4 space-y-3">
          <input name="reason" className="input" placeholder="Motif / note interne (obligatoire pour un refus, communiqué à l’organisateur)" maxLength={500} />
          <div className="flex flex-wrap gap-2">
            {["PENDING", "SUSPENDED"].includes(f.status) && <button name="op" value="approve" className="btn-primary btn-sm">{f.status === "SUSPENDED" ? "Réactiver" : "Valider et publier"}</button>}
            {f.status === "PENDING" && <button name="op" value="reject" className="btn-danger btn-sm">Refuser</button>}
            {["ACTIVE", "CLOSURE_REQUESTED"].includes(f.status) && <button name="op" value="suspend" className="btn-danger btn-sm">Suspendre la collecte</button>}
            {["ACTIVE", "CLOSURE_REQUESTED", "SUSPENDED"].includes(f.status) && <button name="op" value="close" className="btn-secondary btn-sm">Clôturer</button>}
          </div>
        </form>
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-sable-100 pt-5">
          <span className="text-sm text-pierre">Vérification du bénéficiaire (KYC prestataire) :</span>
          <form action={ver} className="flex flex-wrap gap-2">
            <button name="status" value="VERIFIED" className="btn-secondary btn-sm">Marquer vérifié</button>
            <button name="status" value="PENDING" className="btn-ghost btn-sm">En cours</button>
            <button name="status" value="REJECTED" className="btn-ghost btn-sm text-red-700">Refusé</button>
          </form>
          <form action={toggleFeatured.bind(null, f.id)} className="ml-auto"><button className="btn-ghost btn-sm">{f.featured ? "Retirer de la une" : "Mettre en avant"}</button></form>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-serif text-xl">Informations déclarées</h2>
          <dl className="mt-3">
            <Row l="Défunt" v={`${f.deceasedName}${f.deceasedDeathDate ? ` · décès le ${f.deceasedDeathDate.toLocaleDateString("fr-FR")}` : ""}`} />
            <Row l="Raison" v={PURPOSES[f.purpose as Purpose]} />
            <Row l="Objectif" v={f.goalCents ? formatEUR(f.goalCents) : "—"} />
            <Row l="Date de fin" v={f.endDate?.toLocaleDateString("fr-FR") ?? "—"} />
            <Row l="Organisateur" v={<>{f.organizerName} ({f.organizerRelation})<br />{f.organizerEmail} · {f.organizerPhone}</>} />
            <Row l="Compte" v={<>{f.owner.name} · {f.owner.email}<br /><span className="text-xs text-pierre">inscrit le {f.owner.createdAt.toLocaleDateString("fr-FR")}</span></>} />
            <Row l="Bénéficiaire" v={<>{f.beneficiaryName} ({f.beneficiaryRelation})<br />{f.beneficiaryEmail}{f.beneficiaryPhone ? ` · ${f.beneficiaryPhone}` : ""} · {f.beneficiaryCountry}</>} />
            <Row l="Réf. prestataire" v={f.pspUserRef ?? "—"} />
            <Row l="Déclaration" v={`sur l’honneur, le ${dt.format(f.honorDeclarationAt)}`} />
          </dl>
          <details className="mt-4"><summary className="cursor-pointer text-sm text-sauge-700">Lire le texte et l’usage des fonds</summary>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{f.story}</p>
            <p className="mt-3 whitespace-pre-line rounded-xl bg-sable-50 p-3 text-sm">{f.purposeDetail}</p>
          </details>
        </div>
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="font-serif text-xl">Signalements ({f.reports.length})</h2>
            <ul className="mt-3 space-y-3 text-sm">
              {f.reports.map((r) => <li key={r.id} className="rounded-xl bg-sable-50 p-3"><StatusBadge kind="report" status={r.status} /> <strong>{REPORT_REASONS[r.reason as keyof typeof REPORT_REASONS]}</strong><p className="mt-1">{r.details}</p><p className="mt-1 text-xs text-pierre">{dt.format(r.createdAt)}{r.reporterEmail ? ` · ${r.reporterEmail}` : ""}</p></li>)}
              {!f.reports.length && <li className="text-pierre">Aucun signalement.</li>}
            </ul>
          </div>
          <div className="card p-6">
            <h2 className="font-serif text-xl">Messages de soutien</h2>
            <ul className="mt-3 divide-y divide-sable-100 text-sm">
              {f.messages.map((m) => (
                <li key={m.id} className="flex items-start justify-between gap-3 py-3">
                  <span className={m.status === "HIDDEN" ? "text-pierre line-through" : ""}><strong>{m.authorName}</strong> : {m.content}</span>
                  <form action={setMessageStatus.bind(null, m.id)}><button name="status" value={m.status === "HIDDEN" ? "VISIBLE" : "HIDDEN"} className="btn-ghost btn-sm">{m.status === "HIDDEN" ? "Rétablir" : "Masquer"}</button></form>
                </li>
              ))}
              {!f.messages.length && <li className="py-2 text-pierre">Aucun message.</li>}
            </ul>
          </div>
          <div className="card p-6">
            <h2 className="font-serif text-xl">Historique</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {logs.map((l) => <li key={l.id}><span className="text-pierre">{dt.format(l.createdAt)}</span> · {l.action} {l.actor ? `par ${l.actor.name}` : ""}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
