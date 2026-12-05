# Veilleuse · plateforme de cagnottes solidaires après un décès

> « Dans les moments difficiles, la solidarité fait toute la différence. »

Plateforme web permettant de créer une cagnotte en mémoire d’un proche décédé, afin que l’entourage puisse soutenir financièrement la famille.
**Statut : préversion. Les paiements fonctionnent en mode simulation : aucun argent réel ne circule.**

## Démarrage rapide (poste local)

Prérequis : Node.js 20 ou 22.

```bash
npm install
cp .env.example .env            # puis remplacer SESSION_SECRET (openssl rand -hex 32) et ADMIN_PASSWORD
npx prisma db push              # crée la base SQLite locale (dev.db)
npm run db:seed                 # compte admin + cagnottes d’exemple + publicités d’exemple
npm run dev                     # http://localhost:3000
```

Comptes créés par le seed :

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Administrateur | valeur de `ADMIN_EMAIL` | valeur de `ADMIN_PASSWORD` |
| Organisateur de démo | demo.organisateur@veilleuse.local | Demo-organisateur-2026 |

Les cagnottes d’exemple sont marquées « Exemple » et non indexées. `SEED_DEMO=non` crée uniquement l’administrateur.

## Fonctionnalités

- **Public** : accueil (hero, étapes, cagnottes récentes, frais, sécurité, FAQ), liste et recherche des cagnottes, page de cagnotte (photo ou monogramme, message de la famille, usage des fonds, objectif, barre de progression, participants, messages de soutien, partage WhatsApp / Facebook / SMS / partage natif pour Instagram, signalement), image d’aperçu générée automatiquement pour les partages.
- **Participation** : montants suggérés ou libres, détail transparent avant validation (don, commission, frais, montant estimé pour le bénéficiaire), anonymat du nom et/ou du montant, message, page de paiement du prestataire (simulée), page de remerciement. Aucune publicité sur ces pages.
- **Organisateur** : création en 5 étapes (défunt, message, collecte, organisateur, bénéficiaire), URL partageable `/cagnotte/nom-de-la-famille`, validation avant publication, espace personnel (suivi, montants, commission, net, contributions, modification, photo, export CSV, reversements, demande de clôture), export RGPD de ses données, demande de suppression.
- **Administration** : tableau de bord (cagnottes, actives, en attente, collecté, commissions, net, reversé, utilisateurs, signalements, statistiques publicitaires), modération (valider, refuser avec motif, suspendre, réactiver, clôturer, mise en avant), vérification du bénéficiaire, messages et signalements, utilisateurs (suspension avec révocation des sessions), transactions, reversements, publicités (création, image, lien, dates, emplacement, activation, impressions, clics), paramètres (commission configurable, frais de paiement, montants min/max), journal des actions, exports CSV comptables.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) : choix techniques, modèle de données, arborescence
- [docs/DEPLOIEMENT.md](docs/DEPLOIEMENT.md) : mise en production pas à pas
- [docs/PAIEMENTS.md](docs/PAIEMENTS.md) : architecture de paiement et branchement d’un prestataire
- [docs/CONFORMITE.md](docs/CONFORMITE.md) : ce qui doit être validé avant ouverture (juridique, réglementaire)
- [docs/SECURITE.md](docs/SECURITE.md) : mesures de sécurité et RGPD
- [docs/IDENTITE.md](docs/IDENTITE.md) : identité visuelle, logo, ton

## Tests

```bash
npm test               # tests unitaires (calcul des frais, montants, CSV, slugs)
npm run build          # build de production
npm run test:e2e       # 14 parcours complets dans Chrome (base SQLite neuve à chaque exécution)
```
