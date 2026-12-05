import { pickAd } from "@/lib/ads";
import type { AdPlacement } from "@/lib/constants";
import { imageUrl } from "@/lib/uploads";

/** Emplacement publicitaire discret, toujours identifié comme tel. Jamais utilisé sur les pages de paiement. */
export async function AdSlot({ placement, className = "" }: { placement: AdPlacement; className?: string }) {
  const ad = await pickAd(placement);
  if (!ad) return null;
  const img = imageUrl(ad.imagePath);
  return (
    <aside className={`rounded-2xl border border-sable-200/80 bg-sable-50/60 p-4 ${className}`} aria-label="Publicité">
      <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-pierre/80">
        {placement === "FUNDRAISER_SPONSOR" ? "Sponsorisé" : "Publicité"} · {ad.advertiser}
      </p>
      <a href={`/api/ads/${ad.id}/click`} target="_blank" rel="sponsored noopener noreferrer" className="group flex items-center gap-4">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" className="h-16 w-24 flex-none rounded-lg object-cover" />
        )}
        <span className="text-[15px] text-encre/85 group-hover:text-sauge-700">{ad.title}</span>
      </a>
    </aside>
  );
}
