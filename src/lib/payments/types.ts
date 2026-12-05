export type CheckoutRequest = {
  contributionId: string;
  amountCents: number;
  fundraiserId: string;
  beneficiaryPspRef: string | null;
  donorEmail: string;
  returnUrl: string;
};

export type CheckoutSession = { provider: string; providerRef: string; redirectUrl: string };

export type PayoutRequest = { payoutId: string; amountCents: number; beneficiaryPspRef: string | null };

/**
 * Interface commune aux prestataires de paiement.
 * Le site ne voit jamais de numéro de carte : la saisie se fait sur la page (ou le composant)
 * hébergé(e) par le prestataire, qui renvoie ensuite un statut via webhook.
 */
export interface PaymentProvider {
  readonly name: string;
  createCheckout(req: CheckoutRequest): Promise<CheckoutSession>;
  requestPayout(req: PayoutRequest): Promise<{ providerRef: string }>;
}
