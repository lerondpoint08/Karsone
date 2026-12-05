"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { createFundraiser } from "../actions/fundraisers";
import { FormError } from "@/components/AuthShell";
import { SubmitButton } from "@/components/SubmitButton";
import { PURPOSES } from "@/lib/constants";
import { slugify } from "@/lib/slug";

function Section({ n, title, desc, children }: { n: number; title: string; desc?: string; children: React.ReactNode }) {
  return (
    <fieldset className="card p-6 sm:p-9">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-start gap-4">
        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-sauge-50 font-serif text-sauge-700">{n}</span>
        <div>
          <h2 className="font-serif text-2xl">{title}</h2>
          {desc && <p className="mt-1 text-[15px] text-pierre">{desc}</p>}
        </div>
      </div>
      <div className="mt-7 space-y-5">{children}</div>
    </fieldset>
  );
}

export function CreateForm({ host, defaults }: { host: string; defaults: Record<string, string> }) {
  const [state, action] = useActionState(createFundraiser, undefined);
  const v = { ...defaults, ...(state?.fields ?? {}) };
  const [name, setName] = useState(v.deceasedName ?? "");
  const [slugHint, setSlugHint] = useState(v.slugHint ?? "");
  const [preview, setPreview] = useState<string | null>(null);
  const [selfBenef, setSelfBenef] = useState(false);
  const slug = slugify(slugHint || name || "nom-de-la-famille");

  return (
    <form action={action} className="mt-12 space-y-6" encType="multipart/form-data">
      <Section n={1} title="La personne disparue" desc="Ces informations apparaîtront sur la page de la cagnotte.">
        <div>
          <label className="label" htmlFor="deceasedName">Prénom et nom</label>
          <input className="input" id="deceasedName" name="deceasedName" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Jean Martin" />
        </div>
        <div>
          <label className="label" htmlFor="deceasedDeathDate">Date du décès <span className="font-normal text-pierre">(facultatif)</span></label>
          <input className="input" type="date" id="deceasedDeathDate" name="deceasedDeathDate" defaultValue={v.deceasedDeathDate} />
        </div>
        <div>
          <span className="label">Photo <span className="font-normal text-pierre">(facultatif, si la famille le souhaite)</span></span>
          <label className="flex cursor-pointer items-center gap-5 rounded-2xl border border-dashed border-sable-300 bg-sable-50/50 p-5 transition hover:bg-sable-50">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Aperçu" className="h-20 w-20 rounded-xl object-cover" />
            ) : (
              <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-white text-2xl text-sauge-600">+</span>
            )}
            <span className="text-sm text-pierre">Choisir une photo (JPEG, PNG ou WebP, 5 Mo maximum). Sans photo, une illustration sobre sera affichée.</span>
            <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; setPreview(f ? URL.createObjectURL(f) : null); }} />
          </label>
        </div>
      </Section>

      <Section n={2} title="Votre message" desc="Quelques mots pour présenter la personne et la famille, avec vos propres mots.">
        <div>
          <label className="label" htmlFor="title">Titre de la cagnotte</label>
          <input className="input" id="title" name="title" required maxLength={120} defaultValue={v.title} placeholder="Ex. Soutenons la famille de Jean dans cette épreuve" />
        </div>
        <div>
          <label className="label" htmlFor="story">Texte de présentation</label>
          <textarea className="input min-h-44" id="story" name="story" required minLength={40} maxLength={5000} defaultValue={v.story} placeholder="Qui était-il ou elle ? Que souhaite la famille partager ?" />
        </div>
        <div>
          <label className="label" htmlFor="slugHint">Adresse de la cagnotte</label>
          <div className="flex items-stretch overflow-hidden rounded-xl border border-sable-300/70 bg-white focus-within:border-sauge-500 focus-within:ring-4 focus-within:ring-sauge-100">
            <span className="hidden items-center bg-sable-50 px-3 text-sm text-pierre sm:flex">{host}/cagnotte/</span>
            <input className="w-full px-3 py-3 text-[15px] outline-none" id="slugHint" name="slugHint" maxLength={60} value={slugHint} onChange={(e) => setSlugHint(e.target.value)} placeholder={slugify(name || "nom-de-la-famille")} />
          </div>
          <p className="hint">Lien partageable : <span className="text-encre">{host}/cagnotte/{slug}</span></p>
        </div>
      </Section>

      <Section n={3} title="La collecte" desc="Expliquez simplement à quoi serviront les fonds : c’est ce qui inspire confiance.">
        <div>
          <label className="label" htmlFor="purpose">Raison principale</label>
          <select className="input" id="purpose" name="purpose" required defaultValue={v.purpose ?? ""}>
            <option value="" disabled>Choisir…</option>
            {Object.entries(PURPOSES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="purposeDetail">Utilisation prévue des fonds</label>
          <textarea className="input min-h-28" id="purposeDetail" name="purposeDetail" required maxLength={1000} defaultValue={v.purposeDetail} placeholder="Ex. Les sommes serviront à régler les frais d’obsèques et à soutenir Marie et ses enfants dans les prochains mois." />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="goal">Objectif <span className="font-normal text-pierre">(facultatif)</span></label>
            <div className="relative">
              <input className="input pr-10" id="goal" name="goal" inputMode="decimal" defaultValue={v.goal} placeholder="Ex. 3000" />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-pierre">€</span>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="endDate">Date de fin <span className="font-normal text-pierre">(facultatif)</span></label>
            <input className="input" type="date" id="endDate" name="endDate" defaultValue={v.endDate} />
          </div>
        </div>
      </Section>

      <Section n={4} title="Vous, l’organisateur" desc="Vos coordonnées ne sont pas publiées. Seul votre nom apparaît sur la cagnotte.">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="organizerName">Prénom et nom</label>
            <input className="input" id="organizerName" name="organizerName" required defaultValue={v.organizerName} autoComplete="name" />
          </div>
          <div>
            <label className="label" htmlFor="organizerRelation">Votre lien avec le défunt ou la famille</label>
            <input className="input" id="organizerRelation" name="organizerRelation" required defaultValue={v.organizerRelation} placeholder="Ex. Neveu, amie, collègue" />
          </div>
          <div>
            <label className="label" htmlFor="organizerEmail">E-mail</label>
            <input className="input" type="email" id="organizerEmail" name="organizerEmail" required defaultValue={v.organizerEmail} autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="organizerPhone">Téléphone</label>
            <input className="input" type="tel" id="organizerPhone" name="organizerPhone" required defaultValue={v.organizerPhone} autoComplete="tel" placeholder="06 12 34 56 78" />
          </div>
        </div>
      </Section>

      <Section n={5} title="Le bénéficiaire des fonds" desc="La personne qui recevra les sommes collectées, en général un membre proche de la famille. Son identité sera vérifiée par notre prestataire de paiement avant tout reversement.">
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-sauge-600" checked={selfBenef} onChange={(e) => setSelfBenef(e.target.checked)} />
          Je suis moi-même le bénéficiaire
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="beneficiaryName">Prénom et nom</label>
            <input className="input" id="beneficiaryName" name="beneficiaryName" required key={`bn${selfBenef}`} defaultValue={selfBenef ? v.organizerName : v.beneficiaryName} />
          </div>
          <div>
            <label className="label" htmlFor="beneficiaryRelation">Lien avec le défunt</label>
            <input className="input" id="beneficiaryRelation" name="beneficiaryRelation" required defaultValue={v.beneficiaryRelation} placeholder="Ex. Épouse, fils, sœur" />
          </div>
          <div>
            <label className="label" htmlFor="beneficiaryEmail">E-mail</label>
            <input className="input" type="email" id="beneficiaryEmail" name="beneficiaryEmail" required key={`be${selfBenef}`} defaultValue={selfBenef ? v.organizerEmail : v.beneficiaryEmail} />
          </div>
          <div>
            <label className="label" htmlFor="beneficiaryPhone">Téléphone <span className="font-normal text-pierre">(facultatif)</span></label>
            <input className="input" type="tel" id="beneficiaryPhone" name="beneficiaryPhone" defaultValue={v.beneficiaryPhone} />
          </div>
          <div>
            <label className="label" htmlFor="beneficiaryCountry">Pays de résidence</label>
            <select className="input" id="beneficiaryCountry" name="beneficiaryCountry" defaultValue={v.beneficiaryCountry ?? "FR"}>
              <option value="FR">France</option><option value="BE">Belgique</option><option value="CH">Suisse</option><option value="LU">Luxembourg</option>
            </select>
          </div>
        </div>
        <div className="rounded-2xl bg-sable-50 p-5 text-sm leading-relaxed text-pierre">
          <strong className="text-encre">Comment se passe la vérification ?</strong> Après la relecture, le bénéficiaire reçoit une invitation sécurisée de notre prestataire de paiement pour transmettre sa pièce d’identité et son RIB. Ces documents sont déposés directement chez le prestataire : la plateforme ne les conserve pas.
        </div>
      </Section>

      <div className="card space-y-4 p-6 sm:p-9">
        <FormError msg={state?.error} />
        <label className="flex items-start gap-3 text-[15px]">
          <input type="checkbox" name="beneficiaryConsent" required className="mt-1 h-4 w-4 accent-sauge-600" />
          <span>Le bénéficiaire est informé de la création de cette cagnotte et a donné son accord.</span>
        </label>
        <label className="flex items-start gap-3 text-[15px]">
          <input type="checkbox" name="honor" required className="mt-1 h-4 w-4 accent-sauge-600" />
          <span>Je certifie sur l’honneur l’exactitude des informations fournies et j’accepte les <Link href="/conditions-de-collecte" target="_blank" className="underline">conditions de collecte</Link>. Je sais qu’une fausse collecte est constitutive d’une escroquerie.</span>
        </label>
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-pierre">Votre cagnotte sera publiée après validation par notre équipe.</p>
          <SubmitButton className="btn-primary px-8" pendingText="Enregistrement…">Envoyer pour validation</SubmitButton>
        </div>
      </div>
    </form>
  );
}
