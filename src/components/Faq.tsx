const ITEMS: [string, string][] = [
  ["Qui peut créer une cagnotte ?", "Toute personne majeure, proche du défunt ou de sa famille, avec l’accord de la personne qui recevra les fonds (le bénéficiaire). Chaque cagnotte est relue par notre équipe avant d’être publiée."],
  ["Combien coûte le service ?", "La création est gratuite. Une commission de fonctionnement est prélevée sur les sommes collectées, et son taux est affiché sur chaque cagnotte. Avant chaque participation, vous voyez le montant de votre don, la commission, les éventuels frais de paiement et le montant estimé reversé au bénéficiaire."],
  ["Qui reçoit l’argent ?", "Uniquement le bénéficiaire désigné, après vérification de son identité par notre prestataire de paiement. Les fonds ne transitent jamais par le compte personnel de l’organisateur ni par celui de la plateforme."],
  ["Puis-je participer de façon anonyme ?", "Oui. Vous pouvez masquer votre nom et/ou le montant de votre participation sur la page publique. L’organisateur n’a pas accès à vos coordonnées bancaires."],
  ["Comment éviter les fausses collectes ?", "Chaque cagnotte est vérifiée avant publication : identité de l’organisateur, accord et identité du bénéficiaire, cohérence du récit. Chacun peut aussi signaler une cagnotte, et nous pouvons suspendre une collecte à tout moment."],
  ["Mes données bancaires sont-elles stockées ?", "Non. La saisie de la carte se fait directement chez le prestataire de paiement. Nous ne voyons ni ne conservons jamais votre numéro de carte."],
  ["Comment clôturer une cagnotte ?", "L’organisateur peut demander la clôture depuis son espace personnel à tout moment. Les sommes disponibles sont ensuite reversées au bénéficiaire."],
];

export function Faq() {
  return (
    <div className="divide-y divide-sable-200 rounded-3xl border border-sable-200 bg-white">
      {ITEMS.map(([q, a]) => (
        <details key={q} className="group px-6 py-5 sm:px-8 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px] font-medium text-encre">
            {q}
            <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-sable-100 text-sauge-700 transition group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-pierre">{a}</p>
        </details>
      ))}
    </div>
  );
}
