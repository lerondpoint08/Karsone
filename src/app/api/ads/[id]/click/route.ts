import { db } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ad = await db.ad.findUnique({ where: { id } });
  if (!ad || !/^https:\/\//.test(ad.linkUrl)) return new Response("Introuvable", { status: 404 });
  await db.ad.update({ where: { id }, data: { clicks: { increment: 1 } } });
  return Response.redirect(ad.linkUrl, 302);
}
