"use client";
import { useActionState } from "react";
import { updateSettings } from "@/app/actions/admin";
import { FormError, FormOk } from "@/components/AuthShell";
import { SubmitButton } from "@/components/SubmitButton";

export function SettingsForm({ v }: { v: Record<string, string> }) {
  const [state, action] = useActionState(updateSettings, undefined);
  return (
    <form action={action} className="card max-w-2xl space-y-5 p-7">
      <FormError msg={state?.error} /><FormOk msg={state?.ok} />
      <div>
        <label className="label" htmlFor="commission">Taux de commission de la plateforme (%)</label>
        <input className="input max-w-40" id="commission" name="commission" inputMode="decimal" defaultValue={v.commission} required />
        <p className="hint">Appliqué aux nouvelles cagnottes. Le taux est figé à la création de chaque cagnotte, pour la transparence envers les donateurs.</p>
        <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" name="applyToActive" className="accent-sauge-600" /> Appliquer aussi aux cagnottes en ligne et en attente (à annoncer aux organisateurs)</label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="paymentFeePct">Frais de paiement estimés (%)</label><input className="input" id="paymentFeePct" name="paymentFeePct" inputMode="decimal" defaultValue={v.paymentFeePct} /></div>
        <div><label className="label" htmlFor="paymentFeeFixed">Frais de paiement fixes (€)</label><input className="input" id="paymentFeeFixed" name="paymentFeeFixed" inputMode="decimal" defaultValue={v.paymentFeeFixed} /></div>
      </div>
      <p className="hint -mt-2">À renseigner selon le contrat signé avec le prestataire. Affichés au donateur avant chaque participation (0 = aucun frais supplémentaire).</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="min">Participation minimale (€)</label><input className="input" id="min" name="min" inputMode="decimal" defaultValue={v.min} /></div>
        <div><label className="label" htmlFor="max">Participation maximale (€)</label><input className="input" id="max" name="max" inputMode="decimal" defaultValue={v.max} /></div>
      </div>
      <SubmitButton>Enregistrer les paramètres</SubmitButton>
    </form>
  );
}
