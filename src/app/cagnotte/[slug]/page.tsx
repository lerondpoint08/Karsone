import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { totalsOf, isAcceptingContributions, PUBLIC_STATUSES } from "@/lib/fundraisers";
import { getCurrentUser } from "@/lib/session";
import { Portrait } from "@/components/Portrait";
import { Progress } from "@/components/Progress";
import { ShareButtons } from "@/components/ShareButtons";
import { AdSlot } from "@/components/AdSlot";
import { formatEUR, formatRate } from "@/lib/money";
import { PURPOSES, type Purpose } from "@/lib/constants";
import { SITE_URL } from "@/lib/brand";
import { SupportForm, ReportForm } from "./Forms";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const f = await db.fundraiser.findUnique({ where: { slug } });
  if (!f) return null;
  if (!PUBLIC_STATUSES.includes(f.status)) {
    // Aperçu réservé à l'organisateur et aux administrateurs avant publication
    const u = await getCurrentUser();
    if (!u || (u.id !== f.ownerId && u.role !== "ADMIN")) return null;
  }
  return f;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const f = await db.fundraiser.findUnique({ where: { slug } });
  if (!f || !PUBLIC_STATUSES.includes(f.status)) return { title: "Cagnotte", robots: { index: false } };
  const description = `Cagnotte en mémoire de ${f.deceasedName}. ${f.story.slice(0, 140)}…`;
  return {
    title: f.title,
    description,
    openGraph: { title: f.title, description, url: `${SITE_URL}/cagnotte/${f.slug}`, images: [`/cagnotte/${f.slug}/opengraph-image`] },
    robots: f.isDemo ? { index: false } : undefined,
  };
}

const dateFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const relFmt = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });
function ago(d: Date) {
  const s = (d.getTime() - Date.now()) / 1000;
  if (Math.abs(s) < 3600) return relFmt.format(Math.round(s / 60), "minute");
  if (Math.abs(s) < 86400) return relFmt.format(Math.round(s / 3600), "hour");
  return relFmt.format(Math.round(s / 86400), "day");
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = await load(slug);
  if (!f) notFound();
  const [totals, contributions, messages] = await Promise.all([
    totalsOf(f.id),
    db.contribution.findMany({ where: { fundraiserId: f.id, status: "SUCCEEDED" }, orderBy: { paidAt: "desc" }, take: 10 }),
    db.supportMessage.findMany({ where: { fundraiserId: f.id, status: "VISIBLE" }, orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  const open = isAcceptingContributions(f);
  const url = `${SITE_URL}/cagnotte/${f.slug}`;

  return (
    <div className="pb-10">
      {f.status !== "ACTIVE" && (
        <div className="border-b border-ambre-400/30 bg-ambre-400/10 py-3 text-center text-sm text-ambre-600">
          {f.status === "PENDING" && "Aperçu : cette cagnotte est en attente de validation et n’est pas encore visible du public."}
          {f.status === "SUSPENDED" && "Cette cagnotte est suspendue par l’équipe de modération."}
          {f.status === "REJECTED" && "Cette cagnotte a été refusée."}
          {f.status === "CLOSURE_REQUESTED" && "La clôture de cette cagnotte a été demandée. Les participations sont fermées."}
          {f.status === "CLOSED" && "Cette cagnotte est clôturée. Merci à toutes celles et ceux qui ont participé."}
        </div>
      )}
      {f.isDemo && <div className="bg-sable-100 py-2 text-center text-xs text-pierre">Cagnotte d’exemple, créée pour la démonstration de la plateforme.</div>}

      <div className="container-page grid gap-10 pt-10 sm:pt-14 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
        <article className="animate-fade-up">
          <p className="eyebrow">{PURPOSES[f.purpose as Purpose]}</p>
          <h1 className="h-display mt-3 text-4xl leading-tight sm:text-5xl">{f.title}</h1>
          <div className="mt-8 grid gap-6 sm:grid-cols-[220px_1fr] sm:items-end">
            <Portrait name={f.deceasedName} photoPath={f.photoPath} className="aspect-square w-40 sm:w-full" />
            <div>
              <p className="text-sm text-pierre">En mémoire de</p>
              <p className="font-serif text-3xl">{f.deceasedName}</p>
              {f.deceasedDeathDate && <p className="mt-1 text-pierre">Décédé·e le {dateFmt.format(f.deceasedDeathDate)}</p>}
              <p className="mt-4 text-sm text-pierre">
                Organisée par <span className="text-encre">{f.organizerName}</span> ({f.organizerRelation}) · au bénéfice de <span className="text-encre">{f.beneficiaryName}</span> ({f.beneficiaryRelation})
              </p>
              {f.verificationStatus === "VERIFIED" && (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sauge-50 px-3 py-1 text-xs font-medium text-sauge-700">
                  <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="m5 10 3.5 3.5L15 7" /></svg>
                  Bénéficiaire vérifié
                </p>
              )}
            </div>
          </div>

          {/* Bloc de participation mobile */}
          <div className="card mt-8 p-6 lg:hidden">
            <Progress raised={totals.raisedCents} goal={f.goalCents} />
            <p className="mt-3 text-sm text-pierre">{totals.count} {totals.count > 1 ? "participations" : "participation"}</p>
            {open && <Link href={`/cagnotte/${f.slug}/participer`} className="btn-primary mt-5 w-full py-4 text-base">Participer à la cagnotte</Link>}
          </div>

          <section className="mt-10">
            <h2 className="font-serif text-2xl">Le message de la famille</h2>
            <div className="mt-4 whitespace-pre-line text-[17px] leading-[1.8] text-encre/85">{f.story}</div>
          </section>
          <section className="mt-10 rounded-3xl bg-sable-50 p-6 sm:p-8">
            <h2 className="font-serif text-xl">À quoi serviront les fonds</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-encre/85">{f.purposeDetail}</p>
          </section>

          <section className="mt-12" id="messages">
            <h2 className="font-serif text-2xl">Messages de soutien <span className="text-pierre">({messages.length})</span></h2>
            {f.status === "ACTIVE" && <SupportForm fundraiserId={f.id} />}
            <ul className="mt-6 space-y-4">
              {messages.map((m) => (
                <li key={m.id} className="rounded-2xl border border-sable-200/70 bg-white p-5">
                  <p className="whitespace-pre-line leading-relaxed">{m.content}</p>
                  <p className="mt-3 text-sm text-pierre">{m.authorName} · {ago(m.createdAt)}</p>
                </li>
              ))}
              {!messages.length && <li className="text-pierre">Soyez le premier ou la première à laisser un mot à la famille.</li>}
            </ul>
          </section>
        </article>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="card hidden p-7 lg:block">
            <Progress raised={totals.raisedCents} goal={f.goalCents} />
            <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div><p className="font-serif text-2xl">{totals.count}</p><p className="text-pierre">{totals.count > 1 ? "participations" : "participation"}</p></div>
              <div><p className="font-serif text-2xl">{f.endDate ? dateFmt.format(f.endDate) : "—"}</p><p className="text-pierre">date de fin</p></div>
            </div>
            {open ? (
              <Link href={`/cagnotte/${f.slug}/participer`} className="btn-primary mt-6 w-full py-4 text-base">Participer à la cagnotte</Link>
            ) : (
              <p className="mt-6 rounded-xl bg-sable-50 p-4 text-center text-sm text-pierre">Les participations sont fermées.</p>
            )}
            <p className="mt-4 text-center text-xs text-pierre">Commission de la plateforme : {formatRate(f.commissionBps)}, détaillée avant chaque don.</p>
          </div>

          <div className="card p-7">
            <h2 className="font-serif text-xl">Partager la cagnotte</h2>
            <p className="mt-1 mb-4 text-sm text-pierre">Chaque partage aide la famille à être entourée.</p>
            <ShareButtons url={url} text={`Cagnotte en mémoire de ${f.deceasedName} :`} />
          </div>

          <div className="card p-7">
            <h2 className="font-serif text-xl">Participations</h2>
            <ul className="mt-4 divide-y divide-sable-100">
              {contributions.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-3 text-[15px]">
                  <span>
                    {c.anonymous ? "Anonyme" : c.donorName}
                    <span className="block text-xs text-pierre">{ago(c.paidAt ?? c.createdAt)}</span>
                  </span>
                  <span className="text-pierre">{c.hideAmount ? "—" : formatEUR(c.amountCents, true)}</span>
                </li>
              ))}
              {!contributions.length && <li className="py-3 text-sm text-pierre">Aucune participation pour le moment.</li>}
              {totals.count > contributions.length && <li className="pt-3 text-sm text-pierre">et {totals.count - contributions.length} autres participations</li>}
            </ul>
          </div>

          <AdSlot placement="FUNDRAISER_SPONSOR" />

          <details className="rounded-2xl border border-sable-200/70 p-5 text-sm" id="signaler">
            <summary className="cursor-pointer text-pierre">Signaler cette cagnotte</summary>
            <ReportForm fundraiserId={f.id} />
          </details>
        </aside>
      </div>

      {open && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sable-200 bg-white/95 p-3 backdrop-blur lg:hidden">
          <Link href={`/cagnotte/${f.slug}/participer`} className="btn-primary w-full py-3.5">Participer à la cagnotte</Link>
        </div>
      )}
    </div>
  );
}
