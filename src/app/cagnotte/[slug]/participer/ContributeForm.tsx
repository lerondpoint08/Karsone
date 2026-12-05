"use client";
import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { startContribution } from "@/app/actions/fundraisers";
import { FormError } from "@/components/AuthShell";
import { SubmitButton } from "@/components/SubmitButton";
import { computeFees, formatEUR, formatRate, parseEuroInput, type FeeSettings } from "@/lib/money";

const PRESETS = [20, 30, 50, 100, 200];

export function ContributeForm({ fundraiserId, fees, min, max, beneficiary }: { fundraiserId: string; fees: FeeSettings; min: number; max: number; beneficiary: string }) {
  const [state, action] = useActionState(startContribution.bind(null, fundraiserId), undefined);
  const v = state?.fields ?? {};
  const [amount, setAmount] = useState(v.amount ?? "50");
  const cents = parseEuroInput(amount);
  const valid = cents != null && cents >= min && cents <= max;
  const b = useMemo(() => (valid ? computeFees(cents!, fees) : null), [cents, valid, fees]);

  return (
    <form action={action} className="mt-8 space-y-6">
      <div className="card p-6 sm:p-8">
        <h2 className="font-serif text-2xl">Votre participation</h2>
        <div className="mt-5 grid grid-cols-5 gap-2">
          {PRESETS.map((p) => (
            <button type="button" key={p} onClick={() => setAmount(String(p))} className={`rounded-xl border py-3 text-sm sm:text-[15px] whitespace-nowrap font-medium transition ${amount === String(p) ? "border-sauge-600 bg-sauge-50 text-sauge-800" : "border-sable-200 bg-white hover:border-sauge-300"}`}>
              {p} €
            </button>
          ))}
        </div>
        <label className="label mt-5" htmlFor="amount">Montant libre</label>
        <div className="relative">
          <input id="amount" name="amount" inputMode="decimal" className="input pr-10 text-lg" value={amount} onChange={(e) => setAmount(e.target.value)} required aria-describedby="amount-hint" />
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-pierre">€</span>
        </div>
        <p id="amount-hint" className="hint">Entre {formatEUR(min)} et {formatEUR(max)}.</p>

        <div className="mt-6 rounded-2xl bg-sable-50 p-5" aria-live="polite">
          <p className="text-sm font-medium">Détail transparent</p>
          {b ? (
            <dl className="mt-3 space-y-2.5 text-[15px]">
              <div className="flex justify-between"><dt>Votre don</dt><dd>{formatEUR(b.amountCents)}</dd></div>
              <div className="flex justify-between text-pierre"><dt>Commission de la plateforme ({formatRate(fees.commissionBps)})</dt><dd className="whitespace-nowrap">− {formatEUR(b.commissionCents)}</dd></div>
              <div className="flex justify-between text-pierre"><dt>Frais de paiement</dt><dd className="whitespace-nowrap">{b.paymentFeeCents ? `− ${formatEUR(b.paymentFeeCents)}` : "aucun"}</dd></div>
              <div className="flex justify-between border-t border-sable-200 pt-3 font-medium"><dt>Montant estimé pour {beneficiary}</dt><dd className="whitespace-nowrap text-sauge-700">{formatEUR(b.netCents)}</dd></div>
              <div className="flex justify-between pt-1 text-sm text-pierre"><dt>Montant débité sur votre carte</dt><dd>{formatEUR(b.amountCents)}</dd></div>
            </dl>
          ) : (
            <p className="mt-2 text-sm text-pierre">Saisissez un montant valide pour voir le détail.</p>
          )}
        </div>
      </div>

      <div className="card space-y-5 p-6 sm:p-8">
        <h2 className="font-serif text-2xl">Vos informations</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="donorName">Prénom et nom</label>
            <input className="input" id="donorName" name="donorName" required autoComplete="name" defaultValue={v.donorName} />
          </div>
          <div>
            <label className="label" htmlFor="donorEmail">E-mail</label>
            <input className="input" type="email" id="donorEmail" name="donorEmail" required autoComplete="email" defaultValue={v.donorEmail} />
            <p className="hint">Pour votre confirmation, jamais publié.</p>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="message">Un mot pour la famille <span className="font-normal text-pierre">(facultatif)</span></label>
          <textarea className="input min-h-24" id="message" name="message" maxLength={1000} defaultValue={v.message} />
        </div>
        <div className="space-y-3">
          <label className="flex items-center gap-3 text-[15px]"><input type="checkbox" name="anonymous" className="h-4 w-4 accent-sauge-600" defaultChecked={v.anonymous === "on"} />Masquer mon nom sur la page publique</label>
          <label className="flex items-center gap-3 text-[15px]"><input type="checkbox" name="hideAmount" className="h-4 w-4 accent-sauge-600" defaultChecked={v.hideAmount === "on"} />Masquer le montant de ma participation</label>
        </div>
      </div>

      <div className="card space-y-4 p-6 sm:p-8">
        <FormError msg={state?.error} />
        <label className="flex items-start gap-3 text-[15px]">
          <input type="checkbox" name="accept" required className="mt-1 h-4 w-4 accent-sauge-600" />
          <span>J’ai pris connaissance du détail ci-dessus et des <Link href="/conditions-de-collecte" target="_blank" className="underline">conditions de collecte</Link>. Un don à une cagnotte privée n’ouvre pas droit à une réduction d’impôt.</span>
        </label>
        <SubmitButton className="btn-primary w-full py-4 text-base" disabled={!valid} pendingText="Redirection vers le paiement sécurisé…">
          {b ? `Participer · ${formatEUR(b.amountCents)}` : "Participer"}
        </SubmitButton>
        <p className="flex items-center justify-center gap-2 text-center text-xs text-pierre">
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="9" width="12" height="8" rx="2" /><path d="M7 9V6a3 3 0 0 1 6 0v3" /></svg>
          Paiement sur la page sécurisée de notre prestataire. Nous ne voyons jamais votre numéro de carte.
        </p>
      </div>
    </form>
  );
}
