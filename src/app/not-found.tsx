import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="eyebrow">Page introuvable</p>
      <h1 className="h-display mt-4 text-4xl">Cette page n’existe pas, ou plus.</h1>
      <p className="mt-4 text-pierre">Si vous cherchez une cagnotte, vérifiez le lien reçu ou utilisez la recherche.</p>
      <div className="mt-8 flex justify-center gap-3"><Link href="/" className="btn-secondary">Accueil</Link><Link href="/cagnottes" className="btn-primary">Les cagnottes</Link></div>
    </div>
  );
}
