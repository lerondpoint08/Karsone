import { AuthShell } from "@/components/AuthShell";
import { SignupForm } from "./SignupForm";

export const metadata = { title: "Créer un compte" };

export default async function Page({ searchParams }: { searchParams: Promise<{ suite?: string }> }) {
  const { suite } = await searchParams;
  return (
    <AuthShell title="Créer votre compte" subtitle="Il vous permettra de créer et de suivre vos cagnottes.">
      <SignupForm next={suite} />
    </AuthShell>
  );
}
