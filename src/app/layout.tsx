import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CookieBanner } from "@/components/CookieBanner";
import { BRAND, SITE_URL, SLOGAN } from "@/lib/brand";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["SOFT", "opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND} · Cagnottes solidaires après un décès`, template: `%s · ${BRAND}` },
  description: `${SLOGAN} Créez une cagnotte en mémoire d’un proche et permettez à votre entourage de soutenir la famille.`,
  openGraph: { siteName: BRAND, locale: "fr_FR", type: "website" },
  icons: { icon: "/icon.svg" },
  // Version de démonstration : non indexée par les moteurs de recherche
  ...(process.env.NEXT_PUBLIC_NOINDEX === "oui" ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = { themeColor: "#FBF8F3", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="min-h-screen font-sans">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
          Aller au contenu
        </a>
        <Header />
        <main id="contenu">{children}</main>
        <Footer />
        <CookieBanner />
      </body>
    </html>
  );
}
