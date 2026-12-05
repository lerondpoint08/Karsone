import "server-only";
import { simulationProvider } from "./simulation";
import { mangopayProvider } from "./mangopay";
import type { PaymentProvider } from "./types";

export function paymentsMode(): "simulation" | "live" {
  return process.env.PAYMENTS_MODE === "live" ? "live" : "simulation";
}

/**
 * Garde-fou : le mode "live" est refusé tant que la validation juridique n'est pas explicitement confirmée.
 * Voir docs/CONFORMITE.md pour la liste des validations requises.
 */
export function getPaymentProvider(): PaymentProvider {
  if (paymentsMode() === "live") {
    if (process.env.LEGAL_VALIDATION_CONFIRMED !== "oui") {
      throw new Error("Paiements réels bloqués : validation juridique et contrat prestataire non confirmés.");
    }
    return mangopayProvider;
  }
  return simulationProvider;
}
