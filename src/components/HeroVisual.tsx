import { LogoMark } from "./Logo";

/** Illustration de l'interface (aperçu stylisé d'une cagnotte sur smartphone). */
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[420px] animate-fade-up [animation-delay:200ms]" aria-hidden="true">
      <div className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(200,148,90,0.22),transparent)] animate-glow" />
      <div className="mx-auto w-[300px] rounded-[44px] border border-sable-200 bg-white p-3 shadow-[0_40px_80px_-30px_rgba(46,44,41,0.35)]">
        <div className="overflow-hidden rounded-[34px] bg-creme">
          <div className="flex items-center gap-2 px-5 pt-5">
            <LogoMark className="h-6 w-6" />
            <span className="font-serif text-sm">En mémoire de</span>
          </div>
          <div className="mx-5 mt-4 flex aspect-[4/3] items-center justify-center rounded-2xl bg-[radial-gradient(120%_90%_at_30%_20%,#E1EBE6_0%,#C3D6CC_100%)]">
            <span className="font-serif text-4xl text-sauge-700">JM</span>
          </div>
          <div className="px-5 pb-6 pt-4">
            <p className="font-serif text-lg leading-snug">Pour accompagner la famille de Jean</p>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="font-serif text-2xl">3 240 €</span>
              <span className="text-xs text-pierre">sur 5 000 €</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-sable-100">
              <div className="h-full w-[65%] rounded-full bg-sauge-600" />
            </div>
            <p className="mt-2 text-xs text-pierre">48 participations</p>
            <div className="mt-4 rounded-full bg-sauge-600 py-2.5 text-center text-sm font-medium text-white">Participer à la cagnotte</div>
          </div>
        </div>
      </div>
      <div className="absolute -left-20 top-[28%] hidden w-44 rounded-2xl border border-sable-200 bg-white p-3.5 shadow-lg sm:block">
        <p className="text-xs font-medium">Claire a participé</p>
        <p className="mt-1 text-xs leading-relaxed text-pierre">« Toutes nos pensées vous accompagnent. »</p>
      </div>
      <div className="absolute -right-14 top-28 hidden rounded-2xl border border-sable-200 bg-white px-4 py-3 shadow-lg sm:block">
        <p className="text-xs text-pierre">Lien partagé sur</p>
        <p className="text-sm font-medium">WhatsApp · SMS</p>
      </div>
    </div>
  );
}
