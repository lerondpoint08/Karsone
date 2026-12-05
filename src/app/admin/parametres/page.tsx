import { getIntSetting } from "@/lib/settings";
import { paymentsMode } from "@/lib/payments";
import { SettingsForm } from "./SettingsForm";

const n = (c: number) => (c / 100).toString().replace(".", ",");

export default async function Page() {
  const v = {
    commission: n(await getIntSetting("commission_bps")),
    paymentFeePct: n(await getIntSetting("payment_fee_bps")),
    paymentFeeFixed: n(await getIntSetting("payment_fee_fixed_cents")),
    min: n(await getIntSetting("min_contribution_cents")),
    max: n(await getIntSetting("max_contribution_cents")),
  };
  return (
    <div className="space-y-6">
      <h1 className="h-display text-4xl">Paramètres</h1>
      <div className="max-w-2xl rounded-2xl border border-ambre-400/40 bg-ambre-400/10 p-5 text-sm leading-relaxed text-ambre-600">
        Mode de paiement : <strong>{paymentsMode() === "simulation" ? "simulation (aucun flux réel)" : "réel"}</strong>. Le passage en mode réel se fait par configuration serveur et reste bloqué tant que la validation juridique n’est pas confirmée (voir docs/CONFORMITE.md).
      </div>
      <SettingsForm v={v} />
    </div>
  );
}
