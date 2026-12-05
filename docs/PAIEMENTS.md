# Architecture de paiement

## Principes non négociables

1. **Aucun fonds ne transite par un compte personnel** de l’organisateur ou du propriétaire du site. Les fonds sont encaissés et conservés par un prestataire agréé (établissement de paiement ou de monnaie électronique), sur un portefeuille rattaché au bénéficiaire.
2. **Aucune donnée de carte** n’est saisie, transmise ou stockée par la plateforme : la saisie se fait sur la page (ou le composant) hébergé(e) par le prestataire, avec authentification forte (3-D Secure).
3. **Le statut d’un paiement n’est confirmé que par le prestataire** (webhook signé ou relecture via son API), jamais par le navigateur.
4. **Paiements réels bloqués par défaut** : `PAYMENTS_MODE=live` est refusé tant que `LEGAL_VALIDATION_CONFIRMED` ≠ `oui` (`src/lib/payments/index.ts`).

## Flux

```
Donateur → /cagnotte/x/participer (détail des frais) → Contribution PENDING
        → page de paiement du prestataire → webhook → Contribution SUCCEEDED/FAILED
        → page merci ; le message de soutien est publié seulement si le paiement est confirmé
Organisateur → demande de reversement (bénéficiaire VÉRIFIÉ uniquement, montant = net disponible)
Admin → lance le reversement (PayOut prestataire) → PAID
```

## Mode simulation (actuel)

`simulationProvider` redirige vers `/paiement-test/[id]`, qui imite la page du prestataire avec deux boutons (accepté / refusé). Cette page n’existe pas en mode réel.

## Prestataires adaptés aux cagnottes

- **Mangopay** (recommandé à étudier en premier) : conçu pour les plateformes et marketplaces, utilisé par des acteurs de la cagnotte ; gère utilisateurs, KYC du bénéficiaire, portefeuilles, encaissements avec frais plateforme et reversements par virement. Documentation : https://docs.mangopay.com
- **Lemonway** : établissement de paiement français spécialisé marketplaces et financement participatif.
- **Stripe Connect** : possible (comptes connectés), mais vérifier avec Stripe que le cas d’usage « collecte pour un tiers particulier » est accepté.

## Brancher Mangopay (étapes)

1. Ouvrir un compte, signer le contrat, obtenir `CLIENT_ID` / clé API (sandbox puis production).
2. Implémenter `src/lib/payments/mangopay.ts` :
   - à la validation d’une cagnotte : créer le *Natural User* du bénéficiaire et son *Wallet* ; stocker l’identifiant dans `Fundraiser.pspUserRef` ;
   - lancer la vérification d’identité (KYC) côté prestataire ; mettre à jour `verificationStatus` via webhook ;
   - `createCheckout` : *Card Web PayIn* vers le wallet, avec `Fees` = commission ;
   - `requestPayout` : *Bank Wire PayOut* vers l’IBAN enregistré par le bénéficiaire.
3. Implémenter `src/app/api/webhooks/payments/route.ts` (vérification, idempotence, appel à `settleContribution`).
4. Renseigner les frais réels du contrat dans **Admin → Paramètres** pour qu’ils soient affichés aux donateurs.
5. Tester en sandbox, puis passer `PAYMENTS_MODE=live` **uniquement après** la validation décrite dans CONFORMITE.md.
