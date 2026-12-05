import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { paymentsMode } from "@/lib/payments";

const NAV = [
  ["/admin", "Vue d’ensemble"],
  ["/admin/cagnottes", "Cagnottes"],
  ["/admin/moderation", "Modération"],
  ["/admin/transactions", "Transactions"],
  ["/admin/reversements", "Reversements"],
  ["/admin/utilisateurs", "Utilisateurs"],
  ["/admin/publicites", "Publicités"],
  ["/admin/parametres", "Paramètres"],
  ["/admin/journal", "Journal"],
];

export const dynamic = "force-dynamic";
export const metadata = { title: "Administration", robots: { index: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="bg-sable-50/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[220px_1fr]">
        <aside>
          <p className="eyebrow mb-4">Administration</p>
          <nav className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
            {NAV.map(([h, l]) => (
              <Link key={h} href={h} className="whitespace-nowrap rounded-xl px-3 py-2 text-[15px] text-encre/80 transition hover:bg-white hover:text-encre">{l}</Link>
            ))}
          </nav>
          {paymentsMode() === "simulation" && <p className="mt-6 hidden rounded-xl bg-ambre-400/15 p-3 text-xs leading-relaxed text-ambre-600 lg:block">Paiements en mode simulation. Aucun flux financier réel.</p>}
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
