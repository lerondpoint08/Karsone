import { ContentPage } from "@/components/ContentPage";
import { LegalNotice } from "@/components/LegalNotice";

export const metadata = { title: "Politique de cookies" };

export default function Page() {
  return (
    <ContentPage eyebrow="Informations légales" title="Politique de cookies" updated="5 décembre 2026">
      <LegalNotice />
      <h2>Cookies utilisés</h2>
      <ul>
        <li><strong>vl_session</strong> : maintien de votre connexion (strictement nécessaire, 7 jours).</li>
        <li><strong>vl_consent</strong> : mémorisation de votre choix concernant les cookies (6 mois).</li>
      </ul>
      <p>Le site n’utilise actuellement aucun cookie publicitaire ni traceur tiers. Les publicités affichées sont de simples images et liens, sans suivi individuel : seuls des compteurs globaux d’affichages et de clics sont tenus.</p>
      <h2>Mesure d’audience</h2>
      <p>Si un outil de mesure d’audience non exempté de consentement est ajouté, il ne sera activé qu’après votre accord via le bandeau. Vous pouvez modifier votre choix à tout moment en supprimant le cookie vl_consent de votre navigateur.</p>
    </ContentPage>
  );
}
