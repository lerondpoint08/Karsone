"use client";
import { useActionState } from "react";
import { requestAccountDeletion } from "@/app/actions/account";
import { FormOk } from "@/components/AuthShell";

export function DeleteRequest() {
  const [state, action] = useActionState(requestAccountDeletion, undefined);
  if (state?.ok) return <div className="mt-5"><FormOk msg={state.ok} /></div>;
  return (
    <form action={action} className="mt-3">
      <button className="btn-ghost btn-sm -ml-4 text-red-700 hover:bg-red-50">Demander la suppression de mon compte</button>
    </form>
  );
}
