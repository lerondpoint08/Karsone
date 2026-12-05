# Déploiement

## Option recommandée : serveur en France avec Docker (fonctionne tel quel)

Hébergeur suggéré : Scaleway ou OVHcloud (données en France), instance 2 vCPU / 4 Go, Ubuntu 24.04.

1. **Nom de domaine** : réservez-le et faites pointer un enregistrement A vers l’IP du serveur.
2. **Serveur** : installez Docker et Caddy (HTTPS automatique).
   ```bash
   curl -fsSL https://get.docker.com | sh
   apt install -y caddy
   ```
3. **Code** : copiez le projet sur le serveur (git clone ou archive), puis créez `.env` :
   ```bash
   POSTGRES_PASSWORD=$(openssl rand -hex 24)
   SESSION_SECRET=$(openssl rand -hex 32)
   NEXT_PUBLIC_SITE_URL=https://www.votre-domaine.fr
   NEXT_PUBLIC_BRAND_NAME=Veilleuse
   PAYMENTS_MODE=simulation
   LEGAL_VALIDATION_CONFIRMED=non
   ```
4. **Lancement** : `docker compose up -d --build` (les migrations PostgreSQL s’appliquent au démarrage).
5. **Compte administrateur** (une seule fois) :
   ```bash
   docker compose exec -e ADMIN_EMAIL=vous@domaine.fr -e ADMIN_PASSWORD='un-mot-de-passe-long' -e SEED_DEMO=non app npx tsx prisma/seed.ts
   ```
   (`SEED_DEMO=oui` ajoute les cagnottes et publicités d’exemple pour une démonstration.)
6. **HTTPS** : `/etc/caddy/Caddyfile`
   ```
   www.votre-domaine.fr {
     reverse_proxy 127.0.0.1:3000
   }
   ```
   puis `systemctl reload caddy`.
7. **Sauvegardes** : sauvegarde quotidienne de la base (`docker compose exec db pg_dump -U veilleuse veilleuse | gzip > sauvegarde.sql.gz`) et du volume `uploads`, copiées hors du serveur.

Mise à jour : `git pull && docker compose up -d --build`.

## Alternative PaaS (Vercel, Netlify…)

Possible avec une base PostgreSQL managée (Supabase ou Neon en région UE), en lançant `npm run build:pg` et `npm run db:pg:migrate`.
**Limite actuelle** : ces plateformes n’ont pas de disque persistant ; les photos téléversées doivent alors aller sur un stockage objet (S3, Supabase Storage). Adapter `src/lib/uploads.ts` (fonctions `saveImage` / `readImage`) avant de choisir cette option.

## Variables d’environnement

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | Connexion PostgreSQL (production) ou `file:./dev.db` (local) |
| `SESSION_SECRET` | Secret de signature des sessions (32+ caractères aléatoires) |
| `NEXT_PUBLIC_SITE_URL` | URL publique (liens de partage, aperçus). Fixée au moment du build |
| `NEXT_PUBLIC_BRAND_NAME` | Nom affiché de la plateforme. Fixé au moment du build |
| `PAYMENTS_MODE` | `simulation` (défaut) ou `live` |
| `LEGAL_VALIDATION_CONFIRMED` | Doit valoir `oui` pour autoriser `live` |
| `UPLOAD_DIR` | Dossier des photos (volume persistant) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SEED_DEMO` | Utilisés uniquement par le script de seed |

## Comptes externes nécessaires

| Service | Pour quoi | Quand |
|---|---|---|
| Nom de domaine | adresse du site | avant mise en ligne |
| Hébergeur (Scaleway, OVH…) | serveur et base | avant mise en ligne |
| Prestataire de paiement (Mangopay, Lemonway…) | encaissement, KYC, reversements | après validation juridique |
| E-mails transactionnels (Brevo, Postmark…) | confirmations, validation de compte | avant ouverture au public |
| Avocat fintech + expert-comptable | statut, contrats, CGU, fiscalité | avant ouverture au public |
