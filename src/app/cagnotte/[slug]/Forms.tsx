"use client";
import { useActionState } from "react";
import { postSupportMessage, reportFundraiser } from "@/app/actions/fundraisers";
import { FormError, FormOk } from "@/components/AuthShell";
import { SubmitButton } from "@/components/SubmitButton";
import { REPORT_REASONS } from "@/lib/constants";

export function SupportForm({ fundraiserId }: { fundraiserId: string }) {
  const [state, action] = useActionState(postSupportMessage.bind(null, fundraiserId), undefined);
  if (state?.ok) return <div className="mt-5"><FormOk msg={state.ok} /></div>;
  return (
    <form action={action} className="mt-5 space-y-3 rounded-2xl border border-sable-200/70 bg-white p-5">
      <FormError msg={state?.error} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="sr-only" htmlFor="content">Votre message</label>
      <textarea id="content" name="content" required maxLength={1000} className="input min-h-24" placeholder="Un mot pour la famille…" />
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="authorName">Votre nom</label>
        <input id="authorName" name="authorName" required maxLength={80} className="input" placeholder="Votre nom" />
        <SubmitButton className="btn-secondary flex-none">Publier le message</SubmitButton>
      </div>
    </form>
  );
}

export function ReportForm({ fundraiserId }: { fundraiserId: string }) {
  const [state, action] = useActionState(reportFundraiser.bind(null, fundraiserId), undefined);
  if (state?.ok) return <div className="mt-4"><FormOk msg={state.ok} /></div>;
  return (
    <form action={action} className="mt-4 space-y-3">
      <FormError msg={state?.error} />
      <select name="reason" required className="input" defaultValue="">
        <option value="" disabled>Motif du signalement</option>
        {Object.entries(REPORT_REASONS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
      <textarea name="details" required className="input min-h-20" placeholder="Décrivez ce qui vous semble problématique" />
      <input name="email" type="email" className="input" placeholder="Votre e-mail (facultatif, pour vous répondre)" />
      <SubmitButton className="btn-secondary btn-sm w-full">Envoyer le signalement</SubmitButton>
    </form>
  );
}
