import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatEUR } from "@/lib/money";
import { ShareButtons } from "@/components/ShareButtons";
import { LogoMark } from "@/components/Logo";
import { SITE_URL } from "@/lib/brand";

export const metadata = { title: "Merci", robots: { index: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ c?: string }> }) {
  const { slug } = await params;
  const { c: cid } = await searchParams;
  const f = await db.fundraiser.findUnique({ where: { slug } });
  if (!f) notFound();
  const c = cid ? await db.contribution.findFirst({ where: { id: cid, fundraiserId: f.id } }) : null;
  return (
    <div className="container-page py-16 sm:py-24">
      {/* Aucune publicité sur la confirmation de don */}
      <div className="mx-auto max-w-xl text-center animate-fade-up">
        <LogoMark className="mx-auto h-16 w-16" />
        <h1 className="h-display mt-8 text-4xl sm:text-5xl">Merci du fond du cœur.</h1>
        {c?.status === "SUCCEEDED" ? (
          <p className="mt-5 text-lg leading-relaxed text-pierre">
            Votre participation de <strong className="text-encre">{formatEUR(c.amountCents)}</strong> a bien été enregistrée. Environ {formatEUR(c.netCents)} reviendront à la famille de {f.deceasedName}. Une confirmation vous sera envoyée à {c.donorEmail}.
          </p>
        ) : (
          <p className="mt-5 text-lg text-pierre">Votre geste compte pour la famille de {f.deceasedName}.</p>
        )}
        <div className="card mt-10 p-6 text-left">
          <p className="font-medium">Aidez la famille à être entourée</p>
          <p className="mb-4 mt-1 text-sm text-pierre">Partagez la cagnotte avec celles et ceux qui voudraient aussi soutenir.</p>
          <ShareButtons url={`${SITE_URL}/cagnotte/${f.slug}`} text={`Cagnotte en mémoire de ${f.deceasedName} :`} />
        </div>
        <Link href={`/cagnotte/${f.slug}`} className="btn-ghost mt-8">Retour à la cagnotte</Link>
      </div>
    </div>
  );
}
