import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Connexion" };

export default async function Page({ searchParams }: { searchParams: Promise<{ suite?: string }> }) {
  const { suite } = await searchParams;
  return (
    <AuthShell title="Bon retour parmi nous" subtitle="Connectez-vous pour gérer vos cagnottes.">
      <LoginForm next={suite} />
    </AuthShell>
  );
}
