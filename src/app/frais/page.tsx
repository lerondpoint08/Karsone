import { ContentPage } from "@/components/ContentPage";
import { getFeeSettings } from "@/lib/settings";
import { computeFees, formatEUR, formatRate } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Frais et commission" };

export default async function Page() {
  const s = await getFeeSettings();
  const ex = [2000, 5000, 10000, 100000].map((a) => computeFees(a, s));
  return (
    <ContentPage eyebrow="Frais" title="Des frais simples, connus à l’avance." intro="Créer une cagnotte est gratuit. La plateforme se rémunère par une commission unique sur les sommes collectées, affichée sur chaque cagnotte et détaillée avant chaque participation." ad>
      <h2>La commission</h2>
      <p>Le taux de commission en vigueur est de <strong>{formatRate(s.commissionBps)}</strong> des sommes collectées. Il est fixé au moment de la création de la cagnotte et reste affiché sur sa page. Il finance la vérification des cagnottes, la modération, l’accompagnement des familles, la sécurité et l’hébergement.</p>
      <p>Exemple : pour une cagnotte de 1 000 €, la commission est de {formatEUR(ex[3].commissionCents)}, avant éventuels frais de paiement supplémentaires.</p>
      <h2>Les frais de paiement</h2>
      <p>{s.paymentFeeBps || s.paymentFeeFixedCents ? <>Des frais de paiement estimés à {formatRate(s.paymentFeeBps)} {s.paymentFeeFixedCents ? `+ ${formatEUR(s.paymentFeeFixedCents)}` : ""} par participation peuvent s’appliquer. Ils sont toujours affichés avant la confirmation.</> : <>Aucun frais de paiement supplémentaire n’est actuellement appliqué au-delà de la commission. Si cela devait changer, ces frais seraient affichés avant chaque participation.</>}</p>
      <h2>Exemples</h2>
      <div className="not-prose overflow-x-auto rounded-2xl border border-sable-200 bg-white">
        <table className="table-admin">
          <thead><tr><th>Participation</th><th>Commission</th><th>Frais de paiement</th><th>Pour la famille</th></tr></thead>
          <tbody>{ex.map((e) => <tr key={e.amountCents}><td>{formatEUR(e.amountCents)}</td><td>{formatEUR(e.commissionCents)}</td><td>{formatEUR(e.paymentFeeCents)}</td><td className="font-medium text-sauge-700">{formatEUR(e.netCents)}</td></tr>)}</tbody>
        </table>
      </div>
      <h2>Ce que vous voyez avant chaque participation</h2>
      <ul><li>le montant de votre don ;</li><li>les éventuels frais supplémentaires ;</li><li>la commission applicable à la cagnotte ;</li><li>le montant estimé revenant au bénéficiaire.</li></ul>
      <p>Il n’y a ni pourboire caché, ni case pré-cochée, ni frais d’abonnement.</p>
    </ContentPage>
  );
}
