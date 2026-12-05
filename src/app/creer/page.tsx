import { requireUser } from "@/lib/session";
import { getIntSetting } from "@/lib/settings";
import { formatRate } from "@/lib/money";
import { CreateForm } from "./CreateForm";
import { SITE_HOST } from "@/lib/brand";

export const metadata = { title: "Créer une cagnotte" };

export default async function Page() {
  const user = await requireUser("/creer");
  const rate = await getIntSetting("commission_bps");
  return (
    <div className="container-page py-14 sm:py-20">
      <div className="mx-auto max-w-3xl animate-fade-up">
        <p className="eyebrow">Créer une cagnotte</p>
        <h1 className="h-display mt-4 text-4xl sm:text-5xl">Rendre hommage, et rassembler ceux qui veulent aider.</h1>
        <p className="mt-5 text-lg leading-relaxed text-pierre">
          Prenez le temps qu’il vous faut. Votre cagnotte sera relue par notre équipe avant d’être mise en ligne, généralement sous 24 heures. Commission de fonctionnement : {formatRate(rate)} des sommes collectées.
        </p>
        <CreateForm host={SITE_HOST} defaults={{ organizerName: user.name, organizerEmail: user.email }} />
      </div>
    </div>
  );
}
