"use client";
import { useActionState } from "react";
import Link from "next/link";
import { signup } from "../actions/auth";
import { FormError } from "@/components/AuthShell";
import { SubmitButton } from "@/components/SubmitButton";

export function SignupForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signup, undefined);
  return (
    <form action={action} className="space-y-5">
      <FormError msg={state?.error} />
      {next && <input type="hidden" name="suite" value={next} />}
      <div>
        <label className="label" htmlFor="name">Prénom et nom</label>
        <input className="input" id="name" name="name" autoComplete="name" required defaultValue={state?.fields?.name} />
      </div>
      <div>
        <label className="label" htmlFor="email">Adresse e-mail</label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.fields?.email} />
      </div>
      <div>
        <label className="label" htmlFor="password">Mot de passe</label>
        <input className="input" id="password" name="password" type="password" autoComplete="new-password" minLength={10} required />
        <p className="hint">10 caractères minimum, avec au moins une lettre et un chiffre.</p>
      </div>
      <label className="flex items-start gap-3 text-sm text-encre/85">
        <input type="checkbox" name="terms" required className="mt-1 h-4 w-4 accent-sauge-600" />
        <span>J’accepte les <Link href="/cgu" className="underline" target="_blank">conditions générales d’utilisation</Link> et j’ai lu la <Link href="/confidentialite" className="underline" target="_blank">politique de confidentialité</Link>.</span>
      </label>
      <label className="flex items-start gap-3 text-sm text-encre/85">
        <input type="checkbox" name="marketing" className="mt-1 h-4 w-4 accent-sauge-600" />
        <span>J’accepte de recevoir occasionnellement des nouvelles de la plateforme (facultatif).</span>
      </label>
      <SubmitButton className="btn-primary w-full">Créer mon compte</SubmitButton>
      <p className="text-center text-sm text-pierre">
        Déjà un compte ? <Link href="/connexion" className="text-sauge-700 underline underline-offset-4">Se connecter</Link>
      </p>
    </form>
  );
}
