"use client";
import { useActionState } from "react";
import { updateFundraiser } from "@/app/actions/fundraisers";
import { FormError, FormOk } from "@/components/AuthShell";
import { SubmitButton } from "@/components/SubmitButton";

export function EditForm({ id, f, disabled }: { id: string; f: { title: string; story: string; purposeDetail: string }; disabled: boolean }) {
  const [state, action] = useActionState(updateFundraiser.bind(null, id), undefined);
  const v = { ...f, ...(state?.fields ?? {}) };
  return (
    <form action={action} className="mt-4 space-y-4">
      <FormError msg={state?.error} /><FormOk msg={state?.ok} />
      <fieldset disabled={disabled} className="space-y-4">
        <div><label className="label" htmlFor="title">Titre</label><input className="input" id="title" name="title" defaultValue={v.title} required /></div>
        <div><label className="label" htmlFor="story">Texte de présentation</label><textarea className="input min-h-40" id="story" name="story" defaultValue={v.story} required /></div>
        <div><label className="label" htmlFor="purposeDetail">Utilisation des fonds</label><textarea className="input min-h-24" id="purposeDetail" name="purposeDetail" defaultValue={v.purposeDetail} required /></div>
        <div><label className="label" htmlFor="photo">Nouvelle photo</label><input type="file" id="photo" name="photo" accept="image/jpeg,image/png,image/webp" className="text-sm" /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="removePhoto" className="accent-sauge-600" /> Retirer la photo actuelle</label>
        <SubmitButton className="btn-secondary btn-sm">Enregistrer</SubmitButton>
      </fieldset>
    </form>
  );
}
