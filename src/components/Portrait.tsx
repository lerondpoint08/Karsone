import { imageUrl } from "@/lib/uploads";

const TONES = [
  ["#E1EBE6", "#C3D6CC", "#3F594F"],
  ["#F3ECE1", "#E8DCCB", "#7A5A36"],
  ["#EAE7F0", "#D8D3E3", "#4C4763"],
  ["#F2E9E4", "#E5D3C8", "#6E4B3E"],
];

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
}

/** Photo du défunt, ou monogramme doux si la famille n'a pas souhaité de photo. */
export function Portrait({ name, photoPath, className = "", rounded = "rounded-3xl" }: { name: string; photoPath?: string | null; className?: string; rounded?: string }) {
  const src = imageUrl(photoPath);
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={`Portrait de ${name}`} className={`${rounded} object-cover ${className}`} />;
  const tone = TONES[name.length % TONES.length];
  return (
    <div
      className={`${rounded} relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: `radial-gradient(120% 90% at 30% 20%, ${tone[0]} 0%, ${tone[1]} 100%)` }}
      role="img"
      aria-label={`En mémoire de ${name}`}
    >
      <svg viewBox="0 0 100 100" className="absolute -right-6 -bottom-6 h-2/3 w-2/3 opacity-25" aria-hidden="true">
        <path d="M50 8c4 9 15 18 15 32a15 15 0 0 1-30 0c0-8 4-13 8-17 1 6 4 8 6 8-2-8-1-15 1-23Z" fill={tone[2]} />
      </svg>
      <span className="font-serif text-5xl tracking-wide" style={{ color: tone[2] }}>{initials(name)}</span>
    </div>
  );
}
