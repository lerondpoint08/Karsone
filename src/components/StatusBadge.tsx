import { FUNDRAISER_STATUS, VERIFICATION_STATUS, CONTRIBUTION_STATUS, PAYOUT_STATUS } from "@/lib/constants";

const TONE: Record<string, string> = {
  ACTIVE: "bg-sauge-50 text-sauge-700", VERIFIED: "bg-sauge-50 text-sauge-700", SUCCEEDED: "bg-sauge-50 text-sauge-700", PAID: "bg-sauge-50 text-sauge-700", RESOLVED: "bg-sauge-50 text-sauge-700",
  PENDING: "bg-ambre-400/15 text-ambre-600", REQUESTED: "bg-ambre-400/15 text-ambre-600", PROCESSING: "bg-ambre-400/15 text-ambre-600", CLOSURE_REQUESTED: "bg-ambre-400/15 text-ambre-600", OPEN: "bg-ambre-400/15 text-ambre-600", NOT_STARTED: "bg-sable-100 text-pierre",
  REJECTED: "bg-red-50 text-red-700", SUSPENDED: "bg-red-50 text-red-700", FAILED: "bg-red-50 text-red-700",
  CLOSED: "bg-sable-100 text-pierre", REFUNDED: "bg-sable-100 text-pierre", DISMISSED: "bg-sable-100 text-pierre",
};
const LABELS: Record<string, Record<string, string>> = { fundraiser: FUNDRAISER_STATUS, verification: VERIFICATION_STATUS, contribution: CONTRIBUTION_STATUS, payout: PAYOUT_STATUS, report: { OPEN: "Ouvert", RESOLVED: "Traité", DISMISSED: "Classé" } };

export function StatusBadge({ kind, status }: { kind: keyof typeof LABELS; status: string }) {
  return <span className={`badge ${TONE[status] ?? "bg-sable-100 text-pierre"}`}>{LABELS[kind][status] ?? status}</span>;
}
