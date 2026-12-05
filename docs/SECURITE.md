# Sécurité

| Risque | Mesure en place | Fichier |
|---|---|---|
| Vol de mot de passe | bcrypt coût 12 ; 10 caractères min. avec lettre et chiffre | `src/lib/password.ts` |
| Force brute | verrouillage 15 min après 5 échecs ; limitation par IP (connexion, inscription, création, dons, messages, signalements) ; réponse identique e-mail inconnu / mot de passe faux | `src/app/actions/auth.ts`, `src/lib/rate-limit.ts` |
| Vol de session | cookie httpOnly, Secure en production, SameSite=Lax, signé HS256, 7 jours ; révocation via `sessionVersion` (suspension) | `src/lib/session.ts` |
| CSRF | Server Actions Next.js (contrôle d’origine) ; SameSite=Lax | — |
| Accès non autorisé | contrôle de rôle côté serveur sur chaque page/action/export admin ; vérification du propriétaire pour l’espace organisateur ; cagnottes non publiées en 404 | `requireAdmin`, `requireUser` |
| XSS | rendu React échappé ; pas de HTML utilisateur ; liens interdits dans les messages ; CSP stricte | `next.config.ts` |
| Clickjacking | `X-Frame-Options: DENY`, `frame-ancestors 'none'` | `next.config.ts` |
| Fichiers malveillants | type réel vérifié (JPEG/PNG/WebP), 5 Mo max, nom aléatoire, nom de fichier validé à la lecture | `src/lib/uploads.ts` |
| Injection SQL | requêtes Prisma paramétrées | — |
| Injection de formule CSV | préfixe `'` sur les cellules commençant par = + - @ | `src/lib/csv.ts` |
| Robots / spam | pot de miel sur les messages, limitation de débit | — |
| Fraude à la collecte | validation humaine avant publication, déclaration sur l’honneur, accord du bénéficiaire, KYC prestataire avant reversement, reversement uniquement au bénéficiaire vérifié, signalements, suspension | — |
| Traçabilité | journal des actions admin et sensibles (auteur, IP, détails), non modifiable depuis l’interface | `AuditLog` |
| Données bancaires | aucune carte ni IBAN stockés par la plateforme | `docs/PAIEMENTS.md` |

## À ajouter avant ouverture

- Limiteur de débit partagé (Redis/Upstash) si plusieurs instances.
- Double authentification (TOTP) pour les comptes administrateurs.
- Vérification de l’adresse e-mail à l’inscription et e-mails transactionnels (Brevo, Postmark…).
- Réinitialisation du mot de passe par e-mail.
- Sauvegardes chiffrées et testées de la base ; supervision (Sentry) ; test d’intrusion externe.
- Purge automatique selon les durées de conservation validées.
