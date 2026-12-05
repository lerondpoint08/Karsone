"use client";
import Link from "next/link";
import { useState } from "react";

export function MobileMenu({ nav, loggedIn, isAdmin }: { nav: { href: string; label: string }[]; loggedIn: boolean; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-sable-200 bg-white"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-[72px] border-b border-sable-200 bg-creme px-5 pb-6 pt-2 shadow-lg animate-fade-up">
          <nav className="flex flex-col" onClick={() => setOpen(false)}>
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="border-b border-sable-100 py-4 text-lg">
                {n.label}
              </Link>
            ))}
            {isAdmin && <Link href="/admin" className="border-b border-sable-100 py-4 text-lg">Administration</Link>}
            <Link href={loggedIn ? "/espace" : "/connexion"} className="border-b border-sable-100 py-4 text-lg">
              {loggedIn ? "Mon espace" : "Se connecter"}
            </Link>
            <Link href="/creer" className="btn-primary mt-5">Créer une cagnotte</Link>
          </nav>
        </div>
      )}
    </div>
  );
}
