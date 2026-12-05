import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { isAcceptingContributions } from "@/lib/fundraisers";
import { getFeeSettings, getIntSetting } from "@/lib/settings";
import { paymentsMode } from "@/lib/payments";
import { Portrait } from "@/components/Portrait";
import { ContributeForm } from "./ContributeForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Participer", robots: { index: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ echec?: string }> }) {
  const { slug } = await params;
  const { echec } = await searchParams;
  const f = await db.fundraiser.findUnique({ where: { slug } });
  if (!f || !isAcceptingContributions(f)) notFound();
  const fees = await getFeeSettings(f.commissionBps);
  const min = await getIntSetting("min_contribution_cents");
  const max = await getIntSetting("max_contribution_cents");
  return (
    <div className="container-page py-10 sm:py-16">
      {/* Aucune publicité sur le parcours de paiement */}
      <div className="mx-auto max-w-2xl">
        <Link href={`/cagnotte/${f.slug}`} className="text-sm text-pierre hover:text-sauge-700">← Retour à la cagnotte</Link>
        <div className="mt-6 flex items-center gap-5">
          <Portrait name={f.deceasedName} photoPath={f.photoPath} className="h-20 w-20 flex-none" rounded="rounded-2xl" />
          <div>
            <p className="text-sm text-pierre">Participer à la cagnotte en mémoire de</p>
            <h1 className="font-serif text-3xl">{f.deceasedName}</h1>
          </div>
        </div>
        {paymentsMode() === "simulation" && (
          <p className="mt-6 rounded-xl border border-ambre-400/40 bg-ambre-400/10 px-4 py-3 text-sm text-ambre-600">
            Mode test : aucun paiement réel ne sera effectué.
          </p>
        )}
        {echec && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Le paiement n’a pas abouti. Aucun montant n’a été débité. Vous pouvez réessayer.</p>}
        <ContributeForm fundraiserId={f.id} fees={fees} min={min} max={max} beneficiary={f.beneficiaryName} />
      </div>
    </div>
  );
}
