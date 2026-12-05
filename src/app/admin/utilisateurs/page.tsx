import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { setUserStatus } from "@/app/actions/admin";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const me = await requireAdmin();
  const { q = "" } = await searchParams;
  const users = await db.user.findMany({
    where: q ? { OR: [{ email: { contains: q.toLowerCase() } }, { name: { contains: q } }] } : {},
    orderBy: { createdAt: "desc" }, take: 200, include: { _count: { select: { fundraisers: true } } },
  });
  return (
    <div>
      <h1 className="h-display text-4xl">Utilisateurs</h1>
      <form className="mt-6 flex max-w-md gap-2"><input name="q" defaultValue={q} className="input" placeholder="Nom ou e-mail" /><button className="btn-secondary">Chercher</button></form>
      <div className="card mt-6 overflow-x-auto p-2">
        <table className="table-admin">
          <thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Cagnottes</th><th>Inscription</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td><td>{u.email}</td><td>{u.role === "ADMIN" ? "Admin" : "Utilisateur"}</td><td>{u._count.fundraisers}</td>
                <td className="text-pierre">{u.createdAt.toLocaleDateString("fr-FR")}</td>
                <td>{u.status === "ACTIVE" ? <span className="badge bg-sauge-50 text-sauge-700">Actif</span> : <span className="badge bg-red-50 text-red-700">Suspendu</span>}</td>
                <td>{u.id !== me.id && <form action={setUserStatus.bind(null, u.id)}><button name="status" value={u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE"} className="btn-ghost btn-sm">{u.status === "ACTIVE" ? "Suspendre" : "Réactiver"}</button></form>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
