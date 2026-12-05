import Link from "next/link";
import { requireUser } from "@/lib/session";
import { logout } from "../actions/auth";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="flex flex-col justify-between gap-4 border-b border-sable-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Mon espace</p>
          <h1 className="h-display mt-2 text-3xl sm:text-4xl">Bonjour {user.name.split(" ")[0]}</h1>
        </div>
        <nav className="flex flex-wrap gap-1 text-sm">
          <Link href="/espace" className="btn-ghost btn-sm">Mes cagnottes</Link>
          <Link href="/espace/donnees" className="btn-ghost btn-sm">Mes données</Link>
          <form action={logout}><button className="btn-ghost btn-sm">Se déconnecter</button></form>
        </nav>
      </div>
      <div className="pt-8">{children}</div>
    </div>
  );
}
