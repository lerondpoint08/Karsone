"use server";
import { requireUser } from "@/lib/session";
import { audit } from "@/lib/audit";
import type { FormState } from "./auth";

/** La suppression est traitée par un administrateur (vérification des collectes en cours et des obligations de conservation). */
export async function requestAccountDeletion(): Promise<FormState> {
  const u = await requireUser();
  await audit(u.id, "user.deletion_request", { type: "user", id: u.id });
  return { ok: "Votre demande a été enregistrée. Nous la traitons sous 30 jours maximum et vous confirmerons la suppression par e-mail." };
}
