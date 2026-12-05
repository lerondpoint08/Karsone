import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { BRAND, SITE_HOST } from "@/lib/brand";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Image d'aperçu affichée lors du partage sur WhatsApp, Facebook, SMS… */
export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = await db.fundraiser.findUnique({ where: { slug } });
  const name = f && ["ACTIVE", "CLOSED", "CLOSURE_REQUESTED"].includes(f.status) ? f.deceasedName : "";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#FBF8F3", padding: 72, fontFamily: "Georgia, serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 34, color: "#2E2C29" }}>
          <div style={{ width: 44, height: 44, borderRadius: 44, background: "#C8945A" }} />
          {BRAND}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 34, color: "#6B6760" }}>Cagnotte en mémoire de</div>
          <div style={{ fontSize: 88, color: "#2E2C29", lineHeight: 1.05, marginTop: 8 }}>{name || "Cagnotte solidaire"}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28, color: "#4F6F62" }}>
          <div>La solidarité nous rassemble.</div>
          <div style={{ color: "#6B6760" }}>{SITE_HOST}</div>
        </div>
      </div>
    ),
    size,
  );
}
