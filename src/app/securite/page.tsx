import { ContentPage } from "@/components/ContentPage";

export const metadata = { title: "Sécurité et transparence" };

export default function Page() {
  return (
    <ContentPage eyebrow="Sécurité et transparence" title="Protéger les familles, les donateurs et la confiance." intro="Une cagnotte après un décès touche à ce que nous avons de plus précieux. Voici, concrètement, comment nous protégeons chacun." ad>
      <h2>Avant la publication</h2>
      <ul>
        <li>Chaque cagnotte est relue par un membre de l’équipe avant d’être visible.</li>
        <li>L’organisateur crée un compte, donne ses coordonnées et signe une déclaration sur l’honneur.</li>
        <li>Le bénéficiaire est identifié et confirme son accord. Son identité est vérifiée par notre prestataire de paiement avant tout reversement.</li>
        <li>Les collectes incohérentes, incomplètes ou suspectes sont refusées.</li>
      </ul>
      <h2>Pendant la collecte</h2>
      <ul>
        <li>Les fonds sont conservés par le prestataire de paiement, sur un compte dédié, et jamais sur le compte personnel de l’organisateur ou du gérant de la plateforme.</li>
        <li>Les numéros de carte sont saisis directement chez le prestataire de paiement : la plateforme ne les voit ni ne les stocke.</li>
        <li>Les messages publics sont modérés et les liens y sont interdits.</li>
        <li>Une cagnotte peut être suspendue à tout moment en cas de doute.</li>
      </ul>
      <h2>Au moment du reversement</h2>
      <p>Les sommes sont reversées uniquement au bénéficiaire désigné, sur un compte bancaire à son nom enregistré auprès du prestataire de paiement. Chaque reversement est tracé.</p>
      <h2>Protection des comptes et des données</h2>
      <ul>
        <li>Mots de passe chiffrés avec un algorithme de hachage robuste (bcrypt), jamais stockés en clair.</li>
        <li>Verrouillage temporaire après plusieurs tentatives de connexion échouées.</li>
        <li>Connexion chiffrée (HTTPS) et en-têtes de sécurité stricts.</li>
        <li>Toutes les actions des administrateurs sont journalisées.</li>
        <li>Données personnelles limitées au nécessaire, conformément au RGPD. Voir notre <a href="/confidentialite" className="underline">politique de confidentialité</a>.</li>
      </ul>
      <h2 id="signaler">Signaler une cagnotte</h2>
      <p>Chaque page de cagnotte comporte un lien « Signaler cette cagnotte ». Les signalements sont examinés par notre équipe, qui peut demander des justificatifs à l’organisateur, suspendre la collecte et, si nécessaire, transmettre aux autorités compétentes.</p>
    </ContentPage>
  );
}
