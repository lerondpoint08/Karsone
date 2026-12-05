# Architecture technique

## Choix et raisons

| Brique | Choix | Pourquoi |
|---|---|---|
| Framework | **Next.js 15 (App Router) + React 19** | Rendu serveur (rapide sur mobile, bon référencement et aperçus de partage), Server Actions (formulaires sans API à maintenir, protection CSRF intégrée par contrôle d’origine), un seul projet front + back. |
| Langage | **TypeScript** strict | Fiabilité des montants et des statuts, maintenance. |
| Style | **Tailwind CSS 4** | Design system centralisé dans `src/app/globals.css` (couleurs, typographies, composants). |
| Base de données | **PostgreSQL** en production, **SQLite** en local, via **Prisma 6** | Schéma unique, migrations versionnées, requêtes typées. Compatible Supabase, Neon, Scaleway, OVH, Clever Cloud… |
| Authentification | Maison : **bcrypt** (coût 12) + session **JWT HS256** en cookie httpOnly, SameSite=Lax, Secure | Pas de dépendance externe ; révocation possible par `sessionVersion` ; verrouillage après 5 échecs. |
| Paiement | Couche `PaymentProvider` (`src/lib/payments`) : **simulation** active, adaptateur **Mangopay** préparé | Voir PAIEMENTS.md. Le site ne voit jamais de carte. |
| Images | Vérification du type réel (octets magiques), 5 Mo max, noms aléatoires, servies par `/media/…` | Stockage disque/volume ; à remplacer par stockage objet (S3) si hébergement sans disque persistant. |

## Arborescence

```
prisma/schema.prisma          schéma (SQLite local) ; prisma/postgres/ = version PostgreSQL + migrations
prisma/seed.ts                données de démonstration
src/lib/                      logique métier : money (frais), session, password, payments/, settings, audit, ads, uploads, csv
src/app/                      pages (App Router)
  page.tsx                    accueil
  cagnottes/                  liste + recherche
  cagnotte/[slug]/            page publique, participer/, merci/, opengraph-image
  paiement-test/[id]/         page de paiement simulée (mode test uniquement)
  creer/                      formulaire de création
  espace/                     espace organisateur (+ exports, données RGPD)
  admin/                      tableau de bord et gestion
  actions/                    Server Actions (auth, cagnottes, admin, compte)
  api/ads/[id]/click          comptage des clics publicitaires
  api/webhooks/payments       point d’entrée des notifications du prestataire (à implémenter)
src/components/               composants d’interface
tests/                        unitaires (node:test) et e2e (Playwright)
```

## Modèle de données

- **User** : compte (rôle USER/ADMIN, statut, sessionVersion, consentements, verrouillage).
- **Fundraiser** (cagnotte) : défunt, textes, raison, objectif, date de fin, organisateur, bénéficiaire, statut de modération, statut de vérification, référence prestataire, **taux de commission figé à la création**.
- **Contribution** : montant, commission, frais, net, donateur, anonymat, message, statut, référence prestataire.
- **Payout** (reversement), **SupportMessage**, **Report** (signalement), **Ad** (publicité), **Setting** (paramètres dont `commission_bps`), **AuditLog** (journal).

Tous les montants sont stockés en **centimes entiers**. Le taux est en points de base (660 = 6,6 %).

## Cycle de vie d’une cagnotte

`PENDING` (relecture) → `ACTIVE` (publique) → `CLOSURE_REQUESTED` → `CLOSED`
avec `REJECTED` (refus motivé) et `SUSPENDED` (réactivable) possibles à tout moment par l’administration.
Une cagnotte non publique renvoie 404, sauf pour son organisateur et les administrateurs (aperçu).
