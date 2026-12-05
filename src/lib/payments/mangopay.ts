import type { PaymentProvider } from "./types";

/**
 * Adaptateur Mangopay (squelette, non activé).
 *
 * Mangopay est un établissement de monnaie électronique agréé, utilisé par des plateformes de cagnottes.
 * Parcours cible :
 *  1. Création d'un utilisateur Mangopay pour le bénéficiaire (Natural User) + vérification KYC
 *     (pièce d'identité déposée directement chez Mangopay, jamais stockée par la plateforme).
 *  2. Un portefeuille (Wallet) par cagnotte, appartenant au bénéficiaire.
 *  3. Don : PayIn carte "Web" (page hébergée) -> crédit du Wallet ; frais plateforme via le champ Fees.
 *  4. Reversement : PayOut vers le compte bancaire (IBAN) enregistré par le bénéficiaire chez Mangopay.
 *  5. Webhooks (PAYIN_NORMAL_SUCCEEDED, PAYOUT_NORMAL_SUCCEEDED, KYC_SUCCEEDED...) -> /api/webhooks/payments
 *
 * À compléter après signature du contrat et validation juridique. Documentation : https://docs.mangopay.com
 */
export const mangopayProvider: PaymentProvider = {
  name: "mangopay",
  async createCheckout() {
    throw new Error("Adaptateur Mangopay non configuré : voir docs/PAIEMENTS.md");
  },
  async requestPayout() {
    throw new Error("Adaptateur Mangopay non configuré : voir docs/PAIEMENTS.md");
  },
};
