import Link from "next/link";
import { Logo } from "./Logo";
import { getCurrentUser } from "@/lib/session";
import { MobileMenu } from "./MobileMenu";

const NAV = [
  { href: "/cagnottes", label: "Les cagnottes" },
  { href: "/#fonctionnement", label: "Comment ça marche" },
  { href: "/frais", label: "Frais" },
  { href: "/securite", label: "Sécurité" },
];

export async function Header() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-40 border-b border-sable-200/60 bg-creme/85 backdrop-blur-md">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <Link href="/" aria-label="Accueil">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-4 py-2 text-[15px] text-encre/80 transition hover:bg-sable-100 hover:text-encre">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              {user.role === "ADMIN" && (
                <Link href="/admin" className="btn-ghost btn-sm">Administration</Link>
              )}
              <Link href="/espace" className="btn-ghost btn-sm">Mon espace</Link>
            </>
          ) : (
            <Link href="/connexion" className="btn-ghost btn-sm">Se connecter</Link>
          )}
          <Link href="/creer" className="btn-primary btn-sm">Créer une cagnotte</Link>
        </div>
        <MobileMenu nav={NAV} loggedIn={!!user} isAdmin={user?.role === "ADMIN"} />
      </div>
    </header>
  );
}
