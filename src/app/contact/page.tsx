import { ContentPage, ToFill } from "@/components/ContentPage";

export const metadata = { title: "Contact" };

export default function Page() {
  return (
    <ContentPage eyebrow="Contact" title="Nous sommes là pour vous répondre." intro="Une question sur une cagnotte, un doute, un besoin d’aide pour la créer ? Écrivez-nous, une personne vous répondra.">
      <p>E-mail : <ToFill>adresse e-mail de contact</ToFill></p>
      <p>Signalement urgent d’une cagnotte : utilisez le lien « Signaler cette cagnotte » présent sur chaque page.</p>
      <p>Adresse postale : <ToFill>adresse de la société</ToFill></p>
    </ContentPage>
  );
}
