import Link from "next/link";
import { Logo } from "./Logo";
import { BRAND, SLOGAN } from "@/lib/brand";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-sable-200/70 bg-sable-50">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-pierre">{SLOGAN}</p>
        </div>
        <FooterCol title="La plateforme" links={[["/cagnottes", "Découvrir les cagnottes"], ["/creer", "Créer une cagnotte"], ["/frais", "Frais et commission"], ["/securite", "Sécurité et transparence"], ["/partenaires", "Nos partenaires"]]} />
        <FooterCol title="Aide" links={[["/#faq", "Questions fréquentes"], ["/conditions-de-collecte", "Conditions de collecte"], ["/securite#signaler", "Signaler une cagnotte"], ["/contact", "Nous contacter"]]} />
        <FooterCol title="Informations légales" links={[["/mentions-legales", "Mentions légales"], ["/cgu", "Conditions générales d’utilisation"], ["/confidentialite", "Politique de confidentialité"], ["/cookies", "Politique de cookies"]]} />
      </div>
      <div className="border-t border-sable-200/70">
        <div className="container-page flex flex-col gap-2 py-6 text-[13px] text-pierre sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {BRAND}. Plateforme en préversion : les paiements fonctionnent en mode test, aucun débit réel.</p>
          <p>Fait avec soin, en France.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="mb-4 text-sm font-semibold text-encre">{title}</p>
      <ul className="space-y-2.5">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="text-[15px] text-pierre transition hover:text-sauge-700">{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
