import Link from "next/link";
import { Portrait } from "./Portrait";
import { Progress } from "./Progress";
import { PURPOSES, type Purpose } from "@/lib/constants";

type F = { slug: string; deceasedName: string; title: string; photoPath: string | null; purpose: string; goalCents: number | null; isDemo: boolean; status: string };

export function FundraiserCard({ f, raised, count }: { f: F; raised: number; count: number }) {
  return (
    <Link href={`/cagnotte/${f.slug}`} className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(46,44,41,0.25)]">
      <div className="relative">
        <Portrait name={f.deceasedName} photoPath={f.photoPath} className="aspect-[4/3] w-full" rounded="rounded-none" />
        {f.isDemo && <span className="badge absolute left-3 top-3 bg-white/90 text-pierre">Exemple</span>}
        {f.status === "CLOSED" && <span className="badge absolute right-3 top-3 bg-white/90 text-pierre">Clôturée</span>}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow">{PURPOSES[f.purpose as Purpose] ?? "Solidarité"}</p>
        <h3 className="mt-2 font-serif text-xl leading-snug text-encre group-hover:text-sauge-700">{f.title}</h3>
        <p className="mt-1 text-sm text-pierre">En mémoire de {f.deceasedName}</p>
        <div className="mt-auto pt-6">
          <Progress raised={raised} goal={f.goalCents} compact />
          <p className="mt-2 text-[13px] text-pierre">{count} {count > 1 ? "participations" : "participation"}</p>
        </div>
      </div>
    </Link>
  );
}
