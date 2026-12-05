import { formatEUR } from "@/lib/money";

export function Progress({ raised, goal, compact = false }: { raised: number; goal: number | null; compact?: boolean }) {
  const pct = goal ? Math.min(100, Math.round((raised / goal) * 100)) : null;
  return (
    <div>
      <div className={`flex items-baseline justify-between gap-2 ${compact ? "text-sm" : ""}`}>
        <span className={`font-serif ${compact ? "text-xl" : "text-3xl"} text-encre`}>{formatEUR(raised, true)}</span>
        {goal ? <span className="text-sm text-pierre">sur {formatEUR(goal, true)}</span> : <span className="text-sm text-pierre">collectés</span>}
      </div>
      <div className={`mt-2.5 overflow-hidden rounded-full bg-sable-100 ${compact ? "h-1.5" : "h-2.5"}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct ?? undefined} aria-label="Progression de la collecte">
        <div className="h-full rounded-full bg-gradient-to-r from-sauge-500 to-sauge-600 transition-all duration-1000" style={{ width: `${pct ?? (raised > 0 ? 100 : 0)}%`, opacity: pct == null ? 0.35 : 1 }} />
      </div>
    </div>
  );
}
