import { NextResponse } from "next/server";

/**
 * Point d'entrée des notifications du prestataire de paiement (webhooks).
 * À implémenter avec le prestataire retenu :
 *  1. Vérifier la signature / l'authenticité de la notification (ou relire la ressource via l'API du prestataire).
 *  2. Retrouver la contribution via providerRef.
 *  3. Appeler settleContribution(id, succès) — traitement idempotent (statut PENDING uniquement).
 *  4. Idem pour les reversements (PAYOUT_*) et la vérification d'identité (KYC_*).
 * Tant que le prestataire n'est pas configuré, ce point d'entrée refuse toutes les requêtes.
 */
export async function POST() {
  return NextResponse.json({ error: "Prestataire de paiement non configuré" }, { status: 501 });
}
