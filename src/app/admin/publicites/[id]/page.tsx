import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { AdForm } from "../AdForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await db.ad.findUnique({ where: { id } });
  if (!a) notFound();
  return (
    <div className="space-y-6">
      <Link href="/admin/publicites" className="text-sm text-pierre">← Publicités</Link>
      <h1 className="h-display text-4xl">Modifier la publicité</h1>
      <AdForm ad={{ id: a.id, title: a.title, advertiser: a.advertiser, linkUrl: a.linkUrl, placement: a.placement, startsAt: a.startsAt.toISOString().slice(0, 10), endsAt: a.endsAt.toISOString().slice(0, 10), active: a.active }} />
    </div>
  );
}
