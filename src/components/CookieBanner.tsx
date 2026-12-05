"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Bandeau d'information cookies. Le site n'utilise que des cookies strictement nécessaires
 * (session, mémorisation de ce choix). Si des outils de mesure d'audience non exemptés sont ajoutés,
 * ils ne doivent être chargés que si consent === "accepted".
 */
export function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!document.cookie.includes("vl_consent=")) setShow(true);
  }, []);
  function choose(v: "accepted" | "refused") {
    document.cookie = `vl_consent=${v}; Max-Age=${60 * 60 * 24 * 180}; Path=/; SameSite=Lax`;
    setShow(false);
  }
  if (!show) return null;
  return (
    <div role="dialog" aria-label="Gestion des cookies" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-2xl border border-sable-200 bg-white p-4 shadow-xl sm:p-5 animate-fade-up sm:inset-x-6">
      <p className="text-sm leading-relaxed text-encre/90 sm:text-[15px]">
        Nous utilisons uniquement les cookies nécessaires au fonctionnement du site. Aucun traceur publicitaire.{" "}
        <Link href="/cookies" className="underline">En savoir plus</Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => choose("refused")} className="btn-secondary btn-sm">Refuser</button>
        <button onClick={() => choose("accepted")} className="btn-primary btn-sm">Accepter</button>
      </div>
    </div>
  );
}
