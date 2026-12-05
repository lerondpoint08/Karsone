"use client";
import { useActionState } from "react";
import Link from "next/link";
import { login } from "../actions/auth";
import { FormError } from "@/components/AuthShell";
import { SubmitButton } from "@/components/SubmitButton";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-5">
      <FormError msg={state?.error} />
      {next && <input type="hidden" name="suite" value={next} />}
      <div>
        <label className="label" htmlFor="email">Adresse e-mail</label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.fields?.email} />
      </div>
      <div>
        <label className="label" htmlFor="password">Mot de passe</label>
        <input className="input" id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <SubmitButton className="btn-primary w-full">Se connecter</SubmitButton>
      <p className="text-center text-sm text-pierre">
        Pas encore de compte ? <Link href={`/inscription${next ? `?suite=${encodeURIComponent(next)}` : ""}`} className="text-sauge-700 underline underline-offset-4">Créer un compte</Link>
      </p>
    </form>
  );
}
