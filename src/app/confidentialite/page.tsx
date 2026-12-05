import { ContentPage, ToFill } from "@/components/ContentPage";
import { LegalNotice } from "@/components/LegalNotice";

export const metadata = { title: "Politique de confidentialité" };

export default function Page() {
  return (
    <ContentPage eyebrow="Informations légales" title="Politique de confidentialité" updated="5 décembre 2026">
      <LegalNotice />
      <h2>Responsable du traitement</h2>
      <p><ToFill>dénomination et adresse de l’éditeur</ToFill>. Contact pour vos données : <ToFill>e-mail dédié / DPO</ToFill>.</p>
      <h2>Données collectées et finalités</h2>
      <ul>
        <li><strong>Compte</strong> (nom, e-mail, mot de passe haché) : gestion du compte. Base légale : contrat.</li>
        <li><strong>Cagnotte</strong> (informations sur la personne décédée, textes, photo, coordonnées de l’organisateur et du bénéficiaire) : publication, modération, lutte contre la fraude. Base légale : contrat et intérêt légitime.</li>
        <li><strong>Participations</strong> (nom, e-mail, montant, message) : traitement du don, confirmation, obligations comptables et de lutte contre le blanchiment. Base légale : contrat et obligation légale.</li>
        <li><strong>Données d’identité du bénéficiaire</strong> : collectées et conservées directement par le prestataire de paiement, responsable de ses propres traitements.</li>
        <li><strong>Journaux de sécurité</strong> (adresse IP, actions) : sécurité du service. Base légale : intérêt légitime.</li>
        <li><strong>Communications</strong> : uniquement avec votre consentement, retirable à tout moment.</li>
      </ul>
      <h2>Données bancaires</h2>
      <p>Aucune donnée de carte bancaire n’est collectée ni stockée par la plateforme.</p>
      <h2>Durées de conservation</h2>
      <p>Compte : jusqu’à sa suppression puis <ToFill>durée</ToFill>. Données de transaction : 10 ans (obligations comptables) ou <ToFill>durée validée</ToFill>. Journaux : <ToFill>durée</ToFill>.</p>
      <h2>Destinataires</h2>
      <p>Équipe de l’éditeur habilitée, prestataire de paiement, hébergeur (<ToFill>nom, localisation des serveurs</ToFill>), autorités sur réquisition.</p>
      <h2>Vos droits</h2>
      <p>Accès, rectification, effacement, limitation, opposition, portabilité et directives post-mortem. Depuis votre espace, vous pouvez télécharger vos données et demander la suppression de votre compte. Vous pouvez aussi saisir la CNIL (cnil.fr).</p>
    </ContentPage>
  );
}
