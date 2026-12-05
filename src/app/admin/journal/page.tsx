import { db } from "@/lib/db";

const dt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "medium" });

export default async function Page() {
  const logs = await db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 300, include: { actor: { select: { name: true, email: true } } } });
  return (
    <div>
      <h1 className="h-display text-4xl">Journal des actions</h1>
      <p className="mt-3 text-sm text-pierre">Toutes les actions administratives et sensibles sont enregistrées (auteur, date, adresse IP). Ce journal n’est pas modifiable depuis l’interface.</p>
      <div className="card mt-6 overflow-x-auto p-2">
        <table className="table-admin">
          <thead><tr><th>Date</th><th>Auteur</th><th>Action</th><th>Cible</th><th>Détails</th><th>IP</th></tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="whitespace-nowrap text-pierre">{dt.format(l.createdAt)}</td><td>{l.actor?.name ?? "Système / visiteur"}</td>
                <td className="font-mono text-xs">{l.action}</td><td className="text-xs">{l.targetType} {l.targetId?.slice(-8)}</td>
                <td className="max-w-xs break-all font-mono text-xs text-pierre">{l.details}</td><td className="text-xs text-pierre">{l.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
