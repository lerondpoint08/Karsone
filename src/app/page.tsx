import Link from "next/link";
import { db } from "@/lib/db";
import { totalsFor } from "@/lib/fundraisers";
import { getIntSetting } from "@/lib/settings";
import { computeFees, formatEUR, formatRate } from "@/lib/money";
import { FundraiserCard } from "@/components/FundraiserCard";
import { HeroVisual } from "@/components/HeroVisual";
import { Faq } from "@/components/Faq";
import { AdSlot } from "@/components/AdSlot";
import { SLOGAN } from "@/lib/brand";

export const dynamic = "force-dynamic";

const STEPS = [
  ["Créez la cagnotte", "En quelques minutes : le nom de la personne disparue, quelques mots, une photo si vous le souhaitez, et la raison de la collecte."],
  ["Nous la vérifions", "Notre équipe relit chaque cagnotte et s’assure de l’identité de l’organisateur et du bénéficiaire avant publication."],
  ["Partagez le lien", "Envoyez l’adresse de la cagnotte par WhatsApp, SMS, e-mail ou sur les réseaux sociaux. Chacun participe où qu’il soit."],
  ["La famille est soutenue", "Les sommes sont reversées directement au bénéficiaire vérifié, avec un suivi clair à chaque étape."],
];

export default async function Home() {
  const featured = await db.fundraiser.findMany({
    where: { status: "ACTIVE" },
    orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
    take: 3,
  });
  const totals = await totalsFor(featured.map((f) => f.id));
  const rate = await getIntSetting("commission_bps");
  const example = computeFees(100000, { commissionBps: rate, paymentFeeBps: 0, paymentFeeFixedCents: 0 });

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_80%_10%,#F3ECE1_0%,transparent_70%),radial-gradient(50%_50%_at_0%_100%,#E1EBE6_0%,transparent_70%)]" />
        <div className="container-page grid items-center gap-14 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:pb-28">
          <div className="animate-fade-up">
            <p className="eyebrow">Cagnottes solidaires après un décès</p>
            <h1 className="h-display mt-5 text-[42px] leading-[1.05] sm:text-6xl lg:text-[68px]">
              Quand le deuil arrive, personne ne devrait faire face <em className="text-sauge-600">seul</em>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-pierre">
              {SLOGAN} Créez une cagnotte en mémoire d’un proche et permettez à votre entourage d’aider la famille, simplement et en toute confiance.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/creer" className="btn-primary px-8 py-4 text-base">Créer une cagnotte</Link>
              <Link href="/cagnottes" className="btn-secondary px-8 py-4 text-base">Découvrir les cagnottes</Link>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-pierre">
              {["Création gratuite", "Chaque cagnotte vérifiée", "Frais affichés avant chaque don"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <svg viewBox="0 0 20 20" className="h-4 w-4 text-sauge-600" fill="none" stroke="currentColor" strokeWidth="2"><path d="m5 10 3.5 3.5L15 7" /></svg>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <HeroVisual />
        </div>
      </section>

      <div className="container-page">
        <AdSlot placement="HOME_BANNER" />
      </div>

      {/* FONCTIONNEMENT */}
      <section id="fonctionnement" className="container-page scroll-mt-24 py-20 sm:py-28">
        <div className="max-w-2xl">
          <p className="eyebrow">Comment ça marche</p>
          <h2 className="h-display mt-4 text-4xl sm:text-5xl">Quatre étapes, et votre entourage peut vous entourer.</h2>
        </div>
        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="card relative p-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sauge-50 font-serif text-lg text-sauge-700">{i + 1}</span>
              <h3 className="mt-6 font-serif text-xl">{t}</h3>
              <p className="mt-3 leading-relaxed text-pierre">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* CAGNOTTES */}
      {featured.length > 0 && (
        <section className="bg-sable-50 py-20 sm:py-28">
          <div className="container-page">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div className="max-w-xl">
                <p className="eyebrow">Cagnottes récentes</p>
                <h2 className="h-display mt-4 text-4xl sm:text-5xl">Des familles entourées.</h2>
              </div>
              <Link href="/cagnottes" className="btn-secondary">Voir toutes les cagnottes</Link>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((f) => (
                <FundraiserCard key={f.id} f={f} raised={totals.get(f.id)!.raisedCents} count={totals.get(f.id)!.count} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FRAIS */}
      <section id="frais" className="container-page scroll-mt-24 py-20 sm:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Frais de fonctionnement</p>
            <h2 className="h-display mt-4 text-4xl sm:text-5xl">Une commission unique, affichée sans détour.</h2>
            <p className="mt-6 text-lg leading-relaxed text-pierre">
              Créer une cagnotte est gratuit. Pour faire fonctionner la plateforme (vérification des cagnottes, accompagnement, sécurité, hébergement), une commission de <strong className="text-encre">{formatRate(rate)}</strong> est appliquée aux sommes collectées. Avant chaque participation, le donateur voit exactement ce que reçoit la famille.
            </p>
            <Link href="/frais" className="btn-ghost mt-6 -ml-4">Tout savoir sur les frais →</Link>
          </div>
          <div className="card p-8 sm:p-10">
            <p className="text-sm text-pierre">Exemple pour une cagnotte de</p>
            <p className="font-serif text-5xl">{formatEUR(example.amountCents, true)}</p>
            <dl className="mt-8 space-y-4 text-[15px]">
              <div className="flex justify-between"><dt className="text-pierre">Commission de la plateforme ({formatRate(rate)})</dt><dd>{formatEUR(example.commissionCents)}</dd></div>
              <div className="flex justify-between"><dt className="text-pierre">Frais de paiement éventuels</dt><dd className="text-pierre">selon prestataire</dd></div>
              <div className="flex justify-between border-t border-sable-200 pt-4 text-base font-medium"><dt>Reversé à la famille</dt><dd className="text-sauge-700">{formatEUR(example.netCents)}</dd></div>
            </dl>
            <p className="mt-6 text-[13px] text-pierre">Montant avant éventuels frais de paiement supplémentaires, toujours détaillés avant la confirmation d’un don.</p>
          </div>
        </div>
      </section>

      {/* SECURITE */}
      <section className="bg-sauge-800 py-20 text-white sm:py-28">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauge-200">Sécurité et transparence</p>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl">La confiance se construit à chaque étape.</h2>
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Cagnottes vérifiées", "Chaque collecte est relue par une personne avant publication. Les collectes douteuses sont refusées ou suspendues."],
              ["Bénéficiaire identifié", "L’identité du bénéficiaire est vérifiée par le prestataire de paiement avant tout reversement."],
              ["Paiement protégé", "Les cartes sont saisies chez un prestataire de paiement spécialisé. Aucun numéro de carte n’est stocké sur la plateforme."],
              ["Signalement ouvert à tous", "Un doute ? Chaque page permet de signaler une cagnotte. Notre équipe examine chaque signalement."],
            ].map(([t, d]) => (
              <div key={t} className="bg-sauge-800 p-8">
                <h3 className="font-serif text-xl">{t}</h3>
                <p className="mt-3 leading-relaxed text-white/75">{d}</p>
              </div>
            ))}
          </div>
          <Link href="/securite" className="btn mt-10 border border-white/25 text-white hover:bg-white/10">Notre démarche de sécurité</Link>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-page scroll-mt-24 py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="eyebrow">Questions fréquentes</p>
            <h2 className="h-display mt-4 text-4xl">Vos questions, nos réponses.</h2>
            <p className="mt-5 leading-relaxed text-pierre">Une autre question ? <Link href="/contact" className="text-sauge-700 underline underline-offset-4">Écrivez-nous</Link>, nous répondons avec attention.</p>
          </div>
          <Faq />
        </div>
      </section>

      {/* CTA */}
      <section className="container-page">
        <div className="relative overflow-hidden rounded-[36px] bg-sable-100 px-8 py-16 text-center sm:px-16">
          <div className="absolute left-1/2 top-0 -z-0 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ambre-400/30 blur-3xl" />
          <h2 className="h-display relative text-4xl sm:text-5xl">La solidarité nous rassemble.</h2>
          <p className="relative mx-auto mt-5 max-w-xl text-lg text-pierre">Créez une cagnotte en quelques minutes et laissez vos proches vous soutenir.</p>
          <Link href="/creer" className="btn-primary relative mt-8 px-8 py-4 text-base">Créer votre cagnotte</Link>
        </div>
      </section>
    </>
  );
}
