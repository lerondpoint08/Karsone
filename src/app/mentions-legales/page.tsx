import { ContentPage, ToFill } from "@/components/ContentPage";
import { LegalNotice } from "@/components/LegalNotice";
import { BRAND } from "@/lib/brand";

export const metadata = { title: "Mentions légales" };

export default function Page() {
  return (
    <ContentPage eyebrow="Informations légales" title="Mentions légales" updated="5 décembre 2026">
      <LegalNotice />
      <h2>Éditeur du site</h2>
      <p>Le site {BRAND} est édité par <ToFill>dénomination sociale</ToFill>, <ToFill>forme juridique</ToFill> au capital de <ToFill>montant</ToFill> €, immatriculée au RCS de <ToFill>ville</ToFill> sous le numéro <ToFill>SIREN</ToFill>, dont le siège social est situé <ToFill>adresse</ToFill>. Numéro de TVA intracommunautaire : <ToFill>numéro</ToFill>.</p>
      <p>Directeur de la publication : <ToFill>nom</ToFill>. Contact : <ToFill>e-mail</ToFill>.</p>
      <h2>Statut réglementaire</h2>
      <p>Statut et éventuel numéro d’immatriculation (ORIAS, agent de prestataire de services de paiement enregistré auprès de l’ACPR, etc.) : <ToFill>à déterminer après analyse juridique</ToFill>.</p>
      <h2>Services de paiement</h2>
      <p>Les paiements et la conservation des fonds sont assurés par <ToFill>nom du prestataire</ToFill>, <ToFill>statut : établissement de paiement / de monnaie électronique</ToFill> agréé par <ToFill>autorité</ToFill>.</p>
      <h2>Hébergement</h2>
      <p><ToFill>nom, adresse et téléphone de l’hébergeur</ToFill>.</p>
      <h2>Propriété intellectuelle</h2>
      <p>La marque, le logo et les éléments graphiques du site sont la propriété de l’éditeur. Les textes et photos publiés dans les cagnottes restent la propriété de leurs auteurs, qui accordent à l’éditeur une licence d’affichage pour la durée de la cagnotte.</p>
    </ContentPage>
  );
}
