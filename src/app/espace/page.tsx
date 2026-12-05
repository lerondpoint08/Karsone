import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { totalsFor } from "@/lib/fundraisers";
import { Portrait } from "@/components/Portrait";
import { StatusBadge } from "@/components/StatusBadge";
import { formatEUR } from "@/lib/money";

export const metadata = { title: "Mon espace" };

export default async function Page() {
  const user = await requireUser();
  const list = await db.fundraiser.findMany({ where: { ownerId: user.id }, orderBy: { createdAt: "desc" } });
  const totals = await totalsFor(list.map((f) => f.id));
  if (!list.length)
    return (
      <div className="rounded-3xl bg-sable-50 p-10 text-center">
        <p className="font-serif text-2xl">Vous n’avez pas encore de cagnotte.</p>
        <p className="mt-2 text-pierre">Créer une cagnotte prend quelques minutes.</p>
        <Link href="/creer" className="btn-primary mt-6">Créer une cagnotte</Link>
      </div>
    );
  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Link href="/creer" className="btn-primary btn-sm">Nouvelle cagnotte</Link></div>
      {list.map((f) => {
        const t = totals.get(f.id)!;
        return (
          <Link key={f.id} href={`/espace/cagnotte/${f.id}`} className="card flex flex-col gap-5 p-5 transition hover:border-sauge-200 sm:flex-row sm:items-center">
            <Portrait name={f.deceasedName} photoPath={f.photoPath} className="h-20 w-20 flex-none" rounded="rounded-2xl" />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2"><StatusBadge kind="fundraiser" status={f.status} /><StatusBadge kind="verification" status={f.verificationStatus} /></div>
              <p className="mt-2 font-serif text-xl">{f.title}</p>
              <p className="text-sm text-pierre">/cagnotte/{f.slug}</p>
            </div>
            <div className="sm:text-right">
              <p className="font-serif text-2xl">{formatEUR(t.raisedCents)}</p>
              <p className="text-sm text-pierre">{t.count} participation{t.count > 1 ? "s" : ""}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
