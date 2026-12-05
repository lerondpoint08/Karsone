import { randomBytes } from "crypto";
import type { PaymentProvider } from "./types";

/**
 * Prestataire de SIMULATION : aucun argent ne circule.
 * Redirige vers /paiement-test/[id], une page qui imite la page de paiement hébergée d'un prestataire.
 */
export const simulationProvider: PaymentProvider = {
  name: "simulation",
  async createCheckout(req) {
    const providerRef = "sim_" + randomBytes(8).toString("hex");
    return { provider: "simulation", providerRef, redirectUrl: `/paiement-test/${req.contributionId}` };
  },
  async requestPayout() {
    return { providerRef: "simpo_" + randomBytes(8).toString("hex") };
  },
};
