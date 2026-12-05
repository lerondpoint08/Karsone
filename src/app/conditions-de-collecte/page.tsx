import { ContentPage, ToFill } from "@/components/ContentPage";
import { LegalNotice } from "@/components/LegalNotice";
import { getIntSetting } from "@/lib/settings";
import { formatRate } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Conditions de collecte" };

export default async function Page() {
  const rate = await getIntSetting("commission_bps");
  return (
    <ContentPage eyebrow="Informations légales" title="Conditions de collecte" updated="5 décembre 2026">
      <LegalNotice />
      <h2>Qui peut organiser une collecte</h2>
      <p>Toute personne physique majeure, résidant dans un pays où le service est proposé, proche de la personne décédée ou de sa famille, agissant avec l’accord du bénéficiaire.</p>
      <h2>Le bénéficiaire</h2>
      <p>Le bénéficiaire est la seule personne pouvant recevoir les fonds. Il doit être une personne physique majeure, titulaire d’un compte bancaire à son nom, et faire vérifier son identité auprès du prestataire de paiement (pièce d’identité, justificatif bancaire et, le cas échéant, justificatifs complémentaires).</p>
      <h2>Usage des fonds</h2>
      <p>Les fonds doivent être utilisés conformément à l’objet annoncé : frais d’obsèques, aide à la famille, soutien des proches ou organisation d’une aide collective. L’éditeur peut demander des justificatifs.</p>
      <h2>Commission et frais</h2>
      <p>Commission actuelle : {formatRate(rate)} des sommes collectées, figée à la création de la cagnotte. Frais de paiement éventuels : affichés avant chaque participation.</p>
      <h2>Reversements</h2>
      <p>Le bénéficiaire vérifié peut demander le reversement des sommes disponibles depuis l’espace de l’organisateur. Délais indicatifs : <ToFill>selon prestataire</ToFill>.</p>
      <h2>Clôture</h2>
      <p>L’organisateur peut demander la clôture à tout moment. La cagnotte est clôturée automatiquement à la date de fin choisie, le cas échéant.</p>
      <h2>Sommes non réclamées</h2>
      <p>Traitement des fonds non reversés (bénéficiaire non vérifié, injoignable) : <ToFill>à définir avec le prestataire et le conseil juridique</ToFill>.</p>
    </ContentPage>
  );
}
