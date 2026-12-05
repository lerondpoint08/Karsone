import Link from "next/link";
import { db } from "@/lib/db";
import { totalsFor } from "@/lib/fundraisers";
import { getIntSetting } from "@/lib/settings";
import { computeFees, formatEUR, formatRate } from "@/lib/money";
import { FundraiserCard } from "@/components/FundraiserCard";
import { Faq } from "@/components/Faq";
import { AdSlot } from "@/components/AdSlot";
import { SLOGAN, BRAND } from "@/lib/brand";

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
      {/* HERO : photo en fond, texte à gauche */}
      <section className="relative isolate overflow-hidden bg-[#0b0b0b] text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-portrait.jpg"
          alt=""
          className="absolute inset-x-0 top-0 -z-10 h-[62%] w-full object-cover object-[50%_18%] sm:h-[70%] lg:inset-x-auto lg:right-0 lg:h-full lg:w-[58%] lg:object-[50%_15%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0b0b0b] from-45% via-[#0b0b0b]/70 via-60% to-transparent lg:bg-gradient-to-r lg:from-0% lg:via-50% lg:from-[#0b0b0b] lg:via-[#0b0b0b]/85 lg:to-transparent" />
        <div className="container-page flex items-end pb-16 pt-[72vw] sm:pt-[56vw] lg:items-center lg:pb-24 lg:pt-24">
          <div className="max-w-xl animate-fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ambre-400">Cagnottes solidaires après un décès</p>
            <h1 className="mt-5 font-serif text-[42px] leading-[1.05] tracking-tight sm:text-6xl lg:text-[64px]">
              Quand le deuil arrive, personne ne devrait faire face <em className="text-ambre-400">seul</em>.
            </h1>
            <p className="mt-6 font-serif text-2xl text-ambre-400 sm:text-[28px]">« {BRAND} vous aidera à prendre ses 6,6 % »</p>
            <p className="mt-4 text-lg leading-relaxed text-white/80">
              {SLOGAN} Créez une cagnotte en mémoire d’un proche et permettez à votre entourage d’aider la famille, simplement et en toute confiance.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/creer" className="btn-primary px-8 py-4 text-base">Créer une cagnotte</Link>
              <Link href="/cagnottes" className="btn border border-white/30 px-8 py-4 text-base text-white hover:bg-white/10">Découvrir les cagnottes</Link>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/70">
              {["Création gratuite", "Chaque cagnotte vérifiée", "Frais affichés avant chaque don"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <svg viewBox="0 0 20 20" className="h-4 w-4 text-ambre-400" fill="none" stroke="currentColor" strokeWidth="2"><path d="m5 10 3.5 3.5L15 7" /></svg>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="container-page pt-10">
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
