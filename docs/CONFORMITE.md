# Conformité : ce qui doit être validé avant toute ouverture

> Ce document liste les points à faire valider par des professionnels (avocat en droit bancaire et financier / fintech, expert-comptable, DPO). Il ne constitue pas un avis juridique. **Aucune certification, aucun agrément ni aucune garantie n’est revendiqué par la plateforme à ce stade.**

## 1. Statut réglementaire (prioritaire)

Encaisser des fonds pour le compte de tiers est en principe un **service de paiement**, réservé aux établissements agréés. Trois schémas sont habituellement envisagés, à faire trancher par un avocat :

| Schéma | Principe | Démarches |
|---|---|---|
| **Agent de prestataire de services de paiement** | La plateforme agit pour le compte d’un établissement agréé (ex. Mangopay, Lemonway), qui conserve les fonds. | Contrat avec le prestataire ; enregistrement de l’agent par le prestataire auprès de l’ACPR (registre REGAFI). |
| **Plateforme technique sans maniement de fonds** | Les fonds vont directement du donateur au portefeuille du bénéficiaire chez le prestataire ; la plateforme ne perçoit que sa commission. | Analyse juridique du rôle exact de la plateforme et du contrat prestataire. |
| **Établissement de paiement en propre** | Agrément ACPR. | Lourd et coûteux ; non pertinent au démarrage. |

À vérifier également :
- **Statut d’intermédiaire en financement participatif (IFP, immatriculation ORIAS)** : il vise le financement de *projets* par prêts ou dons. Une cagnotte d’aide à une famille n’entre pas forcément dans ce cadre : à faire qualifier. Sources : notice IFP de l’ACPR (https://acpr.banque-france.fr/system/files/2024-12/20231102_ifp_notice_acpr.pdf), fiche ACPR sur le financement participatif (https://acpr.banque-france.fr/system/files/import/acpr/medias/documents/20220831_crowdfunding_information.pdf).
- **Évolutions récentes** sur l’encadrement des cagnottes en ligne et la lutte contre la fraude (voir par ex. https://www.moneyvox.fr/actu/89797/fraude-les-cagnottes-en-ligne-bientot-plus-strictement-encadrees) : faire vérifier l’état du droit à la date d’ouverture.
- **Lutte contre le blanchiment (LCB-FT)** : répartition des obligations entre plateforme et prestataire (vigilance, seuils de vérification d’identité, déclarations).

## 2. Prestataire de paiement

- Choix du prestataire, contrat signé, tarifs réels (à saisir dans Admin → Paramètres).
- Validation par le prestataire que le cas d’usage (collecte pour un particulier endeuillé) est accepté.
- Parcours KYC du bénéficiaire, délais et conditions de reversement, remboursements et litiges (chargebacks), sort des fonds non réclamés.

## 3. Documents contractuels

Les modèles présents sur le site (mentions légales, CGU, confidentialité, cookies, conditions de collecte) contiennent des **[mentions à compléter]** et doivent être relus par un avocat : identité de l’éditeur, statut, prestataire, hébergeur, médiateur de la consommation, responsabilités, remboursements.

## 4. Données personnelles (RGPD)

- Registre des traitements, analyse d’impact si nécessaire (données sensibles possibles dans les récits : santé, religion via les obsèques).
- Durées de conservation à arrêter (comptables, LCB-FT, comptes inactifs).
- Contrats de sous-traitance (hébergeur, prestataire de paiement, e-mailing).
- Information sur les directives relatives aux données après la mort (loi Informatique et Libertés).
- Droit à l’image : l’organisateur doit disposer de l’accord de la famille pour la photo du défunt.

## 5. Fiscalité et comptabilité

- Traitement comptable de la commission (TVA applicable à faire confirmer par l’expert-comptable).
- Information des bénéficiaires sur le régime fiscal des sommes reçues (dons manuels) : à faire valider.
- Les dons à une cagnotte privée n’ouvrent pas droit à réduction d’impôt (mention présente sur le site).

## 6. Publicité

- Identification claire « Publicité / Sponsorisé » (en place), aucune publicité pendant le paiement ou la confirmation (en place).
- Charte des annonceurs acceptés (respect du contexte de deuil), contrats annonceurs, facturation.
- Si un outil publicitaire tiers ou de mesure d’audience est ajouté : consentement préalable (bandeau prévu).

## Activation des paiements réels

Uniquement lorsque les points 1 à 3 sont validés par écrit :
```
PAYMENTS_MODE=live
LEGAL_VALIDATION_CONFIRMED=oui
```
et l’adaptateur du prestataire implémenté et testé en sandbox (voir PAIEMENTS.md).
