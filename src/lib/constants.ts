export const PURPOSES = {
  FUNERAL: "Participer aux frais d’obsèques",
  FAMILY: "Aider financièrement la famille",
  SUPPORT: "Soutenir les proches dans cette période",
  COLLECTIVE: "Organiser une aide collective",
  OTHER: "Autre raison",
} as const;
export type Purpose = keyof typeof PURPOSES;

export const FUNDRAISER_STATUS = {
  PENDING: "En attente de validation",
  ACTIVE: "En ligne",
  REJECTED: "Refusée",
  SUSPENDED: "Suspendue",
  CLOSURE_REQUESTED: "Clôture demandée",
  CLOSED: "Clôturée",
} as const;
export type FundraiserStatus = keyof typeof FUNDRAISER_STATUS;

export const VERIFICATION_STATUS = {
  NOT_STARTED: "Non commencée",
  PENDING: "En cours",
  VERIFIED: "Vérifié",
  REJECTED: "Refusée",
} as const;

export const CONTRIBUTION_STATUS = {
  PENDING: "En attente",
  SUCCEEDED: "Confirmée",
  FAILED: "Échouée",
  REFUNDED: "Remboursée",
} as const;

export const PAYOUT_STATUS = {
  REQUESTED: "Demandé",
  PROCESSING: "En cours",
  PAID: "Versé",
  FAILED: "Échec",
} as const;

export const AD_PLACEMENTS = {
  HOME_BANNER: "Bannière page d’accueil",
  CONTENT_PAGE: "Pages de présentation",
  FUNDRAISER_SPONSOR: "Espace sponsorisé (pages de cagnottes)",
  PARTNERS: "Section partenaires",
} as const;
export type AdPlacement = keyof typeof AD_PLACEMENTS;

export const REPORT_REASONS = {
  FAKE: "Collecte frauduleuse ou mensongère",
  IDENTITY: "Usurpation d’identité",
  CONTENT: "Contenu inapproprié",
  PRIVACY: "Atteinte à la vie privée",
  OTHER: "Autre",
} as const;
