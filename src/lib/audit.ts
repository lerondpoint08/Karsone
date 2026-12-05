import { db } from "./db";
import { clientIp } from "./request";

export async function audit(
  actorId: string | null,
  action: string,
  target?: { type: string; id: string },
  details?: Record<string, unknown> | string,
) {
  await db.auditLog.create({
    data: {
      actorId,
      action,
      targetType: target?.type,
      targetId: target?.id,
      details: details == null ? null : typeof details === "string" ? details : JSON.stringify(details),
      ip: await clientIp().catch(() => null),
    },
  });
}
