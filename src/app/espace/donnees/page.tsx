import { requireUser } from "@/lib/session";
import { db } from "@/lib/db";
import { DeleteRequest } from "./DeleteRequest";

export const metadata = { title: "Mes données" };

export default async function Page() {
  const u = await requireUser();
  const user = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card p-7">
        <h2 className="font-serif text-2xl">Mes informations</h2>
        <dl className="mt-4 space-y-2 text-[15px]">
          <div><dt className="inline text-pierre">Nom : </dt><dd className="inline">{user.name}</dd></div>
          <div><dt className="inline text-pierre">E-mail : </dt><dd className="inline">{user.email}</dd></div>
          <div><dt className="inline text-pierre">CGU acceptées le : </dt><dd className="inline">{user.termsAcceptedAt.toLocaleDateString("fr-FR")}</dd></div>
          <div><dt className="inline text-pierre">Communications : </dt><dd className="inline">{user.marketingConsent ? "acceptées" : "refusées"}</dd></div>
        </dl>
      </div>
      <div className="card p-7">
        <h2 className="font-serif text-2xl">Vos droits (RGPD)</h2>
        <p className="mt-2 leading-relaxed text-pierre">Vous pouvez télécharger l’ensemble de vos données, ou demander la suppression de votre compte. Certaines données liées aux paiements sont conservées le temps exigé par la loi.</p>
        <a href="/espace/donnees/export" className="btn-secondary btn-sm mt-5">Télécharger mes données (JSON)</a>
        <DeleteRequest />
      </div>
    </div>
  );
}
