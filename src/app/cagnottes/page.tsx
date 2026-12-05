import Link from "next/link";
import { db } from "@/lib/db";
import { totalsFor } from "@/lib/fundraisers";
import { FundraiserCard } from "@/components/FundraiserCard";
import { AdSlot } from "@/components/AdSlot";

export const dynamic = "force-dynamic";
export const metadata = { title: "Découvrir les cagnottes" };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 80);
  // Recherche insensible à la casse (PostgreSQL ; SQLite l'est déjà pour les caractères ASCII)
  const ci = process.env.DATABASE_URL?.startsWith("postgres") ? ({ mode: "insensitive" } as const) : {};
  const list = await db.fundraiser.findMany({
    where: {
      status: { in: ["ACTIVE", "CLOSED"] },
      ...(query ? { OR: [{ deceasedName: { contains: query, ...ci } }, { title: { contains: query, ...ci } }, { slug: { contains: query.toLowerCase() } }] } : {}),
    },
    orderBy: [{ status: "asc" }, { publishedAt: "desc" }],
    take: 60,
  });
  const totals = await totalsFor(list.map((f) => f.id));
  return (
    <div className="container-page py-14 sm:py-20">
      <div className="max-w-2xl animate-fade-up">
        <p className="eyebrow">Les cagnottes</p>
        <h1 className="h-display mt-4 text-4xl sm:text-5xl">Chaque cagnotte est un hommage, et un appel à l’entraide.</h1>
      </div>
      <form className="mt-10 flex max-w-xl gap-2" role="search">
        <label htmlFor="q" className="sr-only">Rechercher une cagnotte</label>
        <input id="q" name="q" defaultValue={query} className="input" placeholder="Rechercher par nom…" />
        <button className="btn-primary flex-none">Rechercher</button>
      </form>
      <AdSlot placement="CONTENT_PAGE" className="mt-8" />
      {list.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((f) => <FundraiserCard key={f.id} f={f} raised={totals.get(f.id)!.raisedCents} count={totals.get(f.id)!.count} />)}
        </div>
      ) : (
        <div className="mt-12 rounded-3xl bg-sable-50 p-10 text-center">
          <p className="text-lg">Aucune cagnotte ne correspond à votre recherche.</p>
          <p className="mt-2 text-pierre">Vérifiez l’orthographe, ou demandez directement le lien à l’organisateur.</p>
          <Link href="/creer" className="btn-primary mt-6">Créer une cagnotte</Link>
        </div>
      )}
    </div>
  );
}
