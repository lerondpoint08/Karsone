import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { simulatePayment } from "@/app/actions/fundraisers";
import { formatEUR } from "@/lib/money";
import { paymentsMode } from "@/lib/payments";

export const metadata = { title: "Paiement (simulation)", robots: { index: false } };

/** Imite la page de paiement hébergée d'un prestataire. N'existe qu'en mode simulation. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (paymentsMode() !== "simulation") notFound();
  const c = await db.contribution.findUnique({ where: { id }, include: { fundraiser: true } });
  if (!c || c.status !== "PENDING") notFound();
  const act = simulatePayment.bind(null, c.id);
  return (
    <div className="min-h-[70vh] bg-[#eef1f4] py-14">
      <div className="mx-auto max-w-md px-5">
        <div className="rounded-2xl bg-white p-7 shadow-xl">
          <p className="rounded-lg bg-ambre-400/15 px-3 py-2 text-center text-xs font-semibold uppercase tracking-wide text-ambre-600">Environnement de test · aucun débit</p>
          <p className="mt-6 text-sm text-gray-500">Page de paiement du prestataire (simulée)</p>
          <p className="mt-1 text-3xl font-semibold">{formatEUR(c.amountCents)}</p>
          <p className="mt-1 text-sm text-gray-500">Cagnotte en mémoire de {c.fundraiser.deceasedName}</p>
          <div className="mt-6 space-y-3 rounded-xl border border-dashed border-gray-300 p-4 text-sm text-gray-500">
            En production, le donateur saisit ici sa carte (avec authentification forte 3-D Secure) sur le domaine du prestataire de paiement. La plateforme ne reçoit jamais ces données.
          </div>
          <form action={act} className="mt-6 grid gap-3">
            <button name="outcome" value="success" className="rounded-xl bg-gray-900 py-3.5 font-medium text-white hover:bg-gray-800">Simuler un paiement accepté</button>
            <button name="outcome" value="failure" className="rounded-xl border border-gray-300 py-3.5 font-medium text-gray-700 hover:bg-gray-50">Simuler un paiement refusé</button>
          </form>
        </div>
      </div>
    </div>
  );
}
