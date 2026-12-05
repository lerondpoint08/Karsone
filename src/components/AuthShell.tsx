import { LogoMark } from "./Logo";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="container-page flex justify-center py-16 sm:py-24">
      <div className="w-full max-w-md animate-fade-up">
        <LogoMark className="mx-auto h-12 w-12" />
        <h1 className="h-display mt-6 text-center text-4xl">{title}</h1>
        <p className="mt-3 text-center text-pierre">{subtitle}</p>
        <div className="card mt-10 p-7 sm:p-9">{children}</div>
      </div>
    </div>
  );
}

export function FormError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{msg}</p>;
}
export function FormOk({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p role="status" className="mb-5 rounded-xl bg-sauge-50 px-4 py-3 text-sm text-sauge-800">{msg}</p>;
}
