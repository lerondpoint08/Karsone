import Link from "next/link";
import { db } from "@/lib/db";
import { AD_PLACEMENTS, type AdPlacement } from "@/lib/constants";
import { toggleAd, deleteAd } from "@/app/actions/admin";
import { AdForm } from "./AdForm";
import { imageUrl } from "@/lib/uploads";

export default async function Page() {
  const ads = await db.ad.findMany({ orderBy: { createdAt: "desc" } });
  const now = new Date();
  return (
    <div className="space-y-8">
      <h1 className="h-display text-4xl">Publicités</h1>
      <div className="card overflow-x-auto p-2">
        <table className="table-admin">
          <thead><tr><th>Annonce</th><th>Emplacement</th><th>Diffusion</th><th>Impressions</th><th>Clics</th><th>État</th><th></th></tr></thead>
          <tbody>
            {ads.map((a) => {
              const live = a.active && a.startsAt <= now && a.endsAt >= now;
              const img = imageUrl(a.imagePath);
              return (
                <tr key={a.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <td><div className="flex items-center gap-3">{img && <img src={img} alt="" className="h-10 w-16 rounded object-cover" />}<span><strong>{a.title}</strong><span className="block text-xs text-pierre">{a.advertiser} · {a.linkUrl}</span></span></div></td>
                  <td>{AD_PLACEMENTS[a.placement as AdPlacement]}</td>
                  <td className="whitespace-nowrap text-pierre">{a.startsAt.toLocaleDateString("fr-FR")} → {a.endsAt.toLocaleDateString("fr-FR")}</td>
                  <td>{a.impressions.toLocaleString("fr-FR")}</td>
                  <td>{a.clicks} <span className="text-xs text-pierre">({a.impressions ? ((a.clicks / a.impressions) * 100).toFixed(1) : 0} %)</span></td>
                  <td>{live ? <span className="badge bg-sauge-50 text-sauge-700">En diffusion</span> : <span className="badge bg-sable-100 text-pierre">{a.active ? "Programmée / terminée" : "Désactivée"}</span>}</td>
                  <td className="whitespace-nowrap">
                    <Link href={`/admin/publicites/${a.id}`} className="btn-ghost btn-sm">Modifier</Link>
                    <form action={toggleAd.bind(null, a.id)} className="inline"><button className="btn-ghost btn-sm">{a.active ? "Désactiver" : "Activer"}</button></form>
                    <form action={deleteAd.bind(null, a.id)} className="inline"><button className="btn-ghost btn-sm text-red-700">Supprimer</button></form>
                  </td>
                </tr>
              );
            })}
            {!ads.length && <tr><td colSpan={7} className="text-pierre">Aucune publicité.</td></tr>}
          </tbody>
        </table>
      </div>
      <div><h2 className="mb-4 font-serif text-2xl">Ajouter une publicité</h2><AdForm /></div>
    </div>
  );
}
