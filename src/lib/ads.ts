import { db } from "./db";
import type { AdPlacement } from "./constants";

/** Retourne une publicité active pour l'emplacement et compte une impression. */
export async function pickAd(placement: AdPlacement) {
  const now = new Date();
  const ads = await db.ad.findMany({
    where: { placement, active: true, startsAt: { lte: now }, endsAt: { gte: now } },
  });
  if (!ads.length) return null;
  const ad = ads[Math.floor(Math.random() * ads.length)];
  await db.ad.update({ where: { id: ad.id }, data: { impressions: { increment: 1 } } });
  return ad;
}

export async function activeAds(placement: AdPlacement) {
  const now = new Date();
  const ads = await db.ad.findMany({
    where: { placement, active: true, startsAt: { lte: now }, endsAt: { gte: now } },
    orderBy: { createdAt: "asc" },
  });
  if (ads.length)
    await db.ad.updateMany({ where: { id: { in: ads.map((a) => a.id) } }, data: { impressions: { increment: 1 } } });
  return ads;
}
