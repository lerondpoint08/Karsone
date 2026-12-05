import { ContentPage, ToFill } from "@/components/ContentPage";
import { LegalNotice } from "@/components/LegalNotice";
import { BRAND } from "@/lib/brand";

export const metadata = { title: "Conditions générales d’utilisation" };

export default function Page() {
  return (
    <ContentPage eyebrow="Informations légales" title="Conditions générales d’utilisation" updated="5 décembre 2026">
      <LegalNotice />
      <h2>1. Objet</h2>
      <p>Les présentes conditions encadrent l’utilisation du site {BRAND}, service permettant de créer des cagnottes en ligne en mémoire d’une personne décédée afin de soutenir financièrement ses proches, et d’y participer.</p>
      <h2>2. Comptes</h2>
      <p>La création d’une cagnotte nécessite un compte personnel. L’utilisateur garantit l’exactitude de ses informations, est responsable de la confidentialité de son mot de passe et s’engage à signaler tout usage non autorisé.</p>
      <h2>3. Création et modération des cagnottes</h2>
      <ul>
        <li>Toute cagnotte est soumise à validation avant publication. L’éditeur peut refuser, suspendre ou clôturer une cagnotte notamment en cas de doute sur sa sincérité, d’informations incomplètes, de signalement fondé ou de contenu inapproprié.</li>
        <li>L’organisateur déclare sur l’honneur l’exactitude des informations, et l’accord du bénéficiaire.</li>
        <li>Une fausse collecte est susceptible de constituer une escroquerie (article 313-1 du Code pénal) et pourra être signalée aux autorités.</li>
      </ul>
      <h2>4. Participations</h2>
      <p>Les participations sont des dons à caractère privé au profit du bénéficiaire désigné. Elles n’ouvrent pas droit à réduction d’impôt. Le détail des sommes (don, commission, frais éventuels, montant estimé pour le bénéficiaire) est affiché avant toute validation. Conditions de remboursement : <ToFill>à définir avec le prestataire de paiement</ToFill>.</p>
      <h2>5. Commission</h2>
      <p>L’éditeur perçoit une commission sur les sommes collectées, dont le taux est affiché sur chaque cagnotte et sur la page Frais.</p>
      <h2>6. Contenus publiés</h2>
      <p>Les textes, photos et messages doivent respecter la dignité des personnes, la vie privée et le droit à l’image. L’organisateur garantit disposer des droits sur les photos publiées. Tout contenu peut être signalé et retiré.</p>
      <h2>7. Responsabilité</h2>
      <p>L’éditeur met en œuvre des moyens raisonnables de vérification mais ne peut garantir l’absence totale de fraude. Il ne saurait être tenu responsable de l’usage fait des fonds par le bénéficiaire, au-delà de ses obligations légales.</p>
      <h2>8. Droit applicable</h2>
      <p>Les présentes conditions sont soumises au droit français. Médiateur de la consommation : <ToFill>nom et coordonnées</ToFill>.</p>
    </ContentPage>
  );
}
