import { BRAND } from "@/lib/brand";

/** Logo : une flamme abritée par deux mains en arc. */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#F3ECE1" />
      <path d="M24 10c3.6 4.2 6 7.6 6 11.2A6 6 0 0 1 24 27a6 6 0 0 1-6-5.8c0-3.6 2.4-7 6-11.2Z" fill="#C8945A" />
      <path d="M24 16.5c1.8 2.3 3 4 3 5.6a3 3 0 0 1-6 0c0-1.6 1.2-3.3 3-5.6Z" fill="#F6DDB8" />
      <path d="M10.5 24.5c1.2 7.6 6.6 12.5 13.5 12.5" fill="none" stroke="#4F6F62" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M37.5 24.5C36.3 32.1 30.9 37 24 37" fill="none" stroke="#739A88" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className={`font-serif text-[22px] tracking-tight ${light ? "text-white" : "text-encre"}`}>{BRAND}</span>
    </span>
  );
}
