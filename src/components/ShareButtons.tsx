"use client";
import { useState } from "react";

export function ShareButtons({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const msg = `${text} ${url}`;
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(msg)}`, icon: "M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, icon: "M14 8h2V4.5h-2.5C11 4.5 10 6 10 8.3V10H8v3.5h2V20h3.5v-6.5H16l.5-3.5h-3V8.6c0-.4.2-.6.5-.6Z" },
    { label: "SMS", href: `sms:?&body=${encodeURIComponent(msg)}`, icon: "M4 5h16v11H8l-4 3V5Z" },
  ];
  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }
  async function nativeShare() {
    if (navigator.share) {
      try { await navigator.share({ title: text, url }); } catch {}
    } else copy();
  }
  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {links.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-sm">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d={l.icon} /></svg>
            {l.label}
          </a>
        ))}
        <button type="button" onClick={nativeShare} className="btn-secondary btn-sm" title="Instagram, Messenger, e-mail…">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.6" /></svg>
          Instagram…
        </button>
      </div>
      <button type="button" onClick={copy} className="mt-2 w-full rounded-xl border border-dashed border-sable-300 px-4 py-2.5 text-left text-sm text-pierre transition hover:bg-sable-50">
        {copied ? "✓ Lien copié, vous pouvez le coller dans une story ou un message" : <>Copier le lien : <span className="text-encre">{url.replace(/^https?:\/\//, "")}</span></>}
      </button>
    </div>
  );
}
