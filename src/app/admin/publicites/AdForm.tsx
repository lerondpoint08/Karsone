"use client";
import { useActionState } from "react";
import { saveAd } from "@/app/actions/admin";
import { FormError } from "@/components/AuthShell";
import { SubmitButton } from "@/components/SubmitButton";
import { AD_PLACEMENTS } from "@/lib/constants";

type Ad = { id: string; title: string; advertiser: string; linkUrl: string; placement: string; startsAt: string; endsAt: string; active: boolean };

export function AdForm({ ad }: { ad?: Ad }) {
  const [state, action] = useActionState(saveAd.bind(null, ad?.id ?? null), undefined);
  const today = new Date().toISOString().slice(0, 10);
  const in30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  return (
    <form action={action} className="card space-y-4 p-6">
      <FormError msg={state?.error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="title">Texte de l’annonce</label><input className="input" id="title" name="title" required defaultValue={ad?.title} /></div>
        <div><label className="label" htmlFor="advertiser">Annonceur</label><input className="input" id="advertiser" name="advertiser" required defaultValue={ad?.advertiser} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="linkUrl">Lien externe (https://…)</label><input className="input" id="linkUrl" name="linkUrl" type="url" required defaultValue={ad?.linkUrl} /></div>
        <div><label className="label" htmlFor="placement">Emplacement</label>
          <select className="input" id="placement" name="placement" defaultValue={ad?.placement ?? "HOME_BANNER"}>{Object.entries(AD_PLACEMENTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div><label className="label" htmlFor="image">Image ou bannière (facultatif)</label><input type="file" id="image" name="image" accept="image/jpeg,image/png,image/webp" className="text-sm" /></div>
        <div><label className="label" htmlFor="startsAt">Début de diffusion</label><input className="input" type="date" id="startsAt" name="startsAt" required defaultValue={ad?.startsAt ?? today} /></div>
        <div><label className="label" htmlFor="endsAt">Fin de diffusion</label><input className="input" type="date" id="endsAt" name="endsAt" required defaultValue={ad?.endsAt ?? in30} /></div>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={ad?.active ?? true} className="accent-sauge-600" /> Active</label>
      <p className="text-xs text-pierre">Les publicités sont toujours signalées « Publicité » ou « Sponsorisé » et ne s’affichent jamais pendant le paiement ou la confirmation d’un don.</p>
      <SubmitButton>{ad ? "Enregistrer" : "Ajouter la publicité"}</SubmitButton>
    </form>
  );
}
