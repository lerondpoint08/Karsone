import { AdSlot } from "./AdSlot";

export function ContentPage({ eyebrow, title, intro, children, ad = false, updated }: { eyebrow: string; title: string; intro?: string; children: React.ReactNode; ad?: boolean; updated?: string }) {
  return (
    <div className="container-page py-14 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="h-display mt-4 text-4xl sm:text-5xl">{title}</h1>
        {intro && <p className="mt-5 text-lg leading-relaxed text-pierre">{intro}</p>}
        {updated && <p className="mt-3 text-sm text-pierre">Dernière mise à jour : {updated}</p>}
        <div className="prose-legal mt-10">{children}</div>
        {ad && <AdSlot placement="CONTENT_PAGE" className="mt-12" />}
      </div>
    </div>
  );
}

/** Encadré signalant une information à compléter avant ouverture. */
export function ToFill({ children }: { children: React.ReactNode }) {
  return <span className="rounded bg-ambre-400/15 px-1.5 py-0.5 text-ambre-600">[{children}]</span>;
}
