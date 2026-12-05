/**
 * Données de démonstration : un administrateur, un organisateur, des cagnottes d'exemple (marquées isDemo),
 * des contributions simulées et des publicités. Les noms sont fictifs.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();
const days = (n: number) => new Date(Date.now() - n * 864e5);

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@veilleuse.local").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 12) throw new Error("ADMIN_PASSWORD (12 caractères minimum) est requis pour le seed.");
  const admin = await db.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { email: adminEmail, name: "Administration", role: "ADMIN", passwordHash: await bcrypt.hash(adminPassword, 12), termsAcceptedAt: new Date() },
  });
  if (process.env.SEED_DEMO === "non") return console.log("Admin créé :", admin.email);

  const demo = await db.user.upsert({
    where: { email: "demo.organisateur@veilleuse.local" },
    update: {},
    create: { email: "demo.organisateur@veilleuse.local", name: "Sophie Lambert", passwordHash: await bcrypt.hash("Demo-organisateur-2026", 12), termsAcceptedAt: new Date() },
  });

  const base = {
    isDemo: true, commissionBps: 660, organizerEmail: demo.email, organizerPhone: "06 00 00 00 00", beneficiaryCountry: "FR",
    honorDeclarationAt: new Date(), ownerId: demo.id,
  };
  const list = [
    { slug: "jean-martin", deceasedName: "Jean Martin", title: "Accompagner Marie et les enfants après le départ de Jean", purpose: "FAMILY", goalCents: 500000, featured: true, status: "ACTIVE", verificationStatus: "VERIFIED", organizerName: "Sophie Lambert", organizerRelation: "Amie de la famille", beneficiaryName: "Marie Martin", beneficiaryRelation: "Épouse", beneficiaryEmail: "marie.martin@example.org",
      story: "Jean nous a quittés soudainement le mois dernier, à 52 ans. Menuisier passionné, papa de trois enfants, il était de ceux qui ne refusaient jamais un coup de main.\n\nMarie et les enfants doivent aujourd’hui faire face à son absence, et à des difficultés matérielles qu’ils n’avaient pas imaginées. Nous avons créé cette cagnotte pour leur montrer qu’ils ne sont pas seuls.",
      purposeDetail: "Les sommes aideront Marie à faire face aux dépenses du quotidien dans les mois qui viennent, le temps que la situation se stabilise." },
    { slug: "famille-benali", deceasedName: "Karim Benali", title: "Offrir à Karim des obsèques à son image", purpose: "FUNERAL", goalCents: 400000, featured: true, status: "ACTIVE", verificationStatus: "VERIFIED", organizerName: "Yasmine Benali", organizerRelation: "Fille", beneficiaryName: "Yasmine Benali", beneficiaryRelation: "Fille", beneficiaryEmail: "yasmine.benali@example.org",
      story: "Notre père Karim s’est éteint paisiblement entouré des siens. Il souhaitait reposer dans son village natal, auprès de ses parents.\n\nMerci à toutes celles et ceux qui l’ont connu, aimé, croisé au marché ou sur les terrains de foot du quartier.",
      purposeDetail: "Participer aux frais d’obsèques et de rapatriement, selon le souhait de notre père." },
    { slug: "helene-rousseau", deceasedName: "Hélène Rousseau", title: "Pour Hélène, notre collègue et amie", purpose: "COLLECTIVE", goalCents: null, featured: false, status: "ACTIVE", verificationStatus: "PENDING", organizerName: "Équipe de l’école Jules-Ferry", organizerRelation: "Collègues", beneficiaryName: "Paul Rousseau", beneficiaryRelation: "Fils", beneficiaryEmail: "paul.rousseau@example.org",
      story: "Hélène a enseigné pendant vingt-huit ans dans notre école. Des générations d’élèves se souviennent de sa douceur et de ses dictées du vendredi.\n\nL’équipe, les parents et les anciens élèves se rassemblent pour soutenir sa famille.",
      purposeDetail: "Une aide collective remise à Paul, son fils, pour la famille." },
    { slug: "lucas-petit", deceasedName: "Lucas Petit", title: "Soutenir les parents de Lucas", purpose: "SUPPORT", goalCents: 300000, featured: false, status: "PENDING", verificationStatus: "PENDING", organizerName: "Thomas Girard", organizerRelation: "Oncle", beneficiaryName: "Claire Petit", beneficiaryRelation: "Mère", beneficiaryEmail: "claire.petit@example.org",
      story: "Lucas avait 19 ans. Il rêvait de devenir infirmier. Nous voulons entourer Claire et Antoine, ses parents, dans cette épreuve immense.",
      purposeDetail: "Permettre à ses parents de prendre le temps nécessaire, sans souci financier, dans les semaines qui viennent." },
  ];
  const donors = ["Claire D.", "Famille Moreau", "Nicolas", "Les voisins du 12", "Amélie R.", "Pierre et Julie", "Anonyme", "Collègues de l’atelier", "Isabelle", "Mehdi", "Sandrine L.", "Le club de foot", "Catherine", "Hugo", "Nadia et Samir"];
  const msgs = ["Toutes nos pensées vous accompagnent.", "Il nous manquera tellement. Courage à toute la famille.", "Avec toute notre affection, vous n’êtes pas seuls.", "Un homme au grand cœur. Nous pensons fort à vous.", "Merci pour tout ce qu’il nous a donné."];

  for (const [i, f] of list.entries()) {
    const exists = await db.fundraiser.findUnique({ where: { slug: f.slug } });
    if (exists) continue;
    const created = await db.fundraiser.create({ data: { ...base, ...f, publishedAt: f.status === "ACTIVE" ? days(20 - i * 4) : null, createdAt: days(21 - i * 4) } });
    if (f.status !== "ACTIVE") continue;
    const n = [18, 12, 9][i] ?? 0;
    for (let k = 0; k < n; k++) {
      const amount = [2000, 3000, 5000, 10000, 2500, 15000, 4000][(k + i) % 7];
      const commission = Math.round((amount * 660) / 10000);
      const anonymous = donors[(k + i) % donors.length] === "Anonyme";
      await db.contribution.create({
        data: { fundraiserId: created.id, amountCents: amount, commissionCents: commission, paymentFeeCents: 0, netCents: amount - commission, commissionBps: 660,
          donorName: donors[(k + i) % donors.length], donorEmail: `donateur${k}@example.org`, anonymous, hideAmount: k % 5 === 3, status: "SUCCEEDED", provider: "simulation", providerRef: `sim_seed_${i}_${k}`,
          createdAt: days(18 - k * 0.9), paidAt: days(18 - k * 0.9) },
      });
    }
    for (let k = 0; k < 3; k++)
      await db.supportMessage.create({ data: { fundraiserId: created.id, authorName: donors[(k * 3 + i) % donors.length], content: msgs[(k + i) % msgs.length], createdAt: days(15 - k * 4) } });
  }

  if (!(await db.ad.count())) {
    const in60 = new Date(Date.now() + 60 * 864e5);
    await db.ad.createMany({ data: [
      { title: "Être accompagné dans le deuil : groupes de parole près de chez vous", advertiser: "Association partenaire (exemple)", linkUrl: "https://example.org/accompagnement", placement: "HOME_BANNER", startsAt: days(1), endsAt: in60 },
      { title: "Préparer des obsèques sereinement : nos conseils pratiques", advertiser: "Pompes funèbres partenaires (exemple)", linkUrl: "https://example.org/obseques", placement: "FUNDRAISER_SPONSOR", startsAt: days(1), endsAt: in60 },
      { title: "Démarches après un décès : le guide pas à pas", advertiser: "Notaire partenaire (exemple)", linkUrl: "https://example.org/demarches", placement: "CONTENT_PAGE", startsAt: days(1), endsAt: in60 },
      { title: "Fleurs et compositions livrées avec délicatesse", advertiser: "Fleuriste partenaire (exemple)", linkUrl: "https://example.org/fleurs", placement: "PARTNERS", startsAt: days(1), endsAt: in60 },
      { title: "Soutien psychologique pour les familles endeuillées", advertiser: "Cabinet partenaire (exemple)", linkUrl: "https://example.org/soutien", placement: "PARTNERS", startsAt: days(1), endsAt: in60 },
    ] });
  }
  console.log("Seed terminé. Admin :", admin.email, "· Organisateur démo : demo.organisateur@veilleuse.local / Demo-organisateur-2026");
}

main().finally(() => db.$disconnect());
