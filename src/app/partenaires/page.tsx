import { ContentPage } from "@/components/ContentPage";
import { activeAds } from "@/lib/ads";
import { imageUrl } from "@/lib/uploads";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nos partenaires" };

export default async function Page() {
  const partners = await activeAds("PARTNERS");
  return (
    <ContentPage eyebrow="Partenaires" title="Ils accompagnent les familles à nos côtés." intro="Professionnels du funéraire, de l’accompagnement du deuil ou du soutien aux familles : nos partenaires sont choisis pour leur sérieux et leur respect. Les contenus ci-dessous sont des communications partenaires.">
      <div className="not-prose grid gap-4 sm:grid-cols-2">
        {partners.map((p) => {
          const img = imageUrl(p.imagePath);
          return (
            <a key={p.id} href={`/api/ads/${p.id}/click`} target="_blank" rel="sponsored noopener noreferrer" className="card block p-6 transition hover:border-sauge-200">
              <p className="text-[11px] uppercase tracking-[0.14em] text-pierre">Partenaire</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {img && <img src={img} alt="" className="mt-3 h-28 w-full rounded-xl object-cover" />}
              <p className="mt-3 font-serif text-xl">{p.advertiser}</p>
              <p className="mt-1 text-pierre">{p.title}</p>
            </a>
          );
        })}
        {!partners.length && <p className="text-pierre">Les partenaires seront présentés prochainement.</p>}
      </div>
      <h2>Devenir partenaire</h2>
      <p>Vous êtes un professionnel et souhaitez soutenir les familles ? <a href="/contact" className="underline">Contactez-nous</a>. Nous n’acceptons que des partenariats compatibles avec le respect dû aux personnes en deuil.</p>
    </ContentPage>
  );
}
