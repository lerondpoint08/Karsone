import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const u = await getCurrentUser();
  if (!u) return new Response("Non connecté", { status: 401 });
  const user = await db.user.findUniqueOrThrow({
    where: { id: u.id },
    select: { id: true, email: true, name: true, phone: true, createdAt: true, termsAcceptedAt: true, marketingConsent: true, lastLoginAt: true,
      fundraisers: { include: { contributions: true, messages: true, payouts: true } } },
  });
  const donations = await db.contribution.findMany({ where: { donorEmail: u.email } });
  return new Response(JSON.stringify({ exportedAt: new Date().toISOString(), user, donationsMadeWithThisEmail: donations }, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": 'attachment; filename="mes-donnees.json"' },
  });
}
