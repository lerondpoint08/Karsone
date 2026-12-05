import { test, expect, type Page } from "@playwright/test";
import path from "path";

const ADMIN = { email: "admin@test.local", password: "Admin-Test-2026!" };
const stamp = Date.now().toString().slice(-6);
const ORGA = { name: "Camille Test", email: `camille${stamp}@example.org`, password: "MotDePasse-2026" };
const DECEASED = `Robert Durand ${stamp}`;

async function login(page: Page, email: string, password: string, expectSuccess = true) {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  if (expectSuccess) await page.waitForURL((u) => !u.pathname.startsWith("/connexion"));
  else await expect(page.locator("p[role=alert]")).toBeVisible();
}
async function logout(page: Page) {
  await page.context().clearCookies();
}

test.describe.serial("Parcours complets", () => {
  let slug = "";

  test("accueil : sections, cagnottes d'exemple, frais, FAQ, pied de page", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("personne ne devrait faire face");
    await expect(page.getByRole("link", { name: "Créer une cagnotte" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Découvrir les cagnottes" }).first()).toBeVisible();
    await expect(page.getByText("Comment ça marche").first()).toBeVisible();
    await expect(page.getByText("66,00 €").first()).toBeVisible(); // 6,6 % de 1 000 €
    await expect(page.getByText("934,00 €").first()).toBeVisible();
    await expect(page.getByText("Questions fréquentes").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Mentions légales" })).toBeVisible();
    await expect(page.getByLabel("Publicité").first()).toContainText("Publicité");
    await expect(page.getByText("Jean Martin").first()).toBeVisible();
  });

  test("protection : création et admin inaccessibles sans connexion", async ({ page }) => {
    await page.goto("/creer");
    await expect(page).toHaveURL(/\/connexion\?suite=%2Fcreer/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/connexion/);
    const r = await page.request.get("/admin/export/transactions");
    expect(r.status()).toBe(403);
  });

  test("inscription : mot de passe faible refusé puis compte créé", async ({ page }) => {
    await page.goto("/inscription?suite=/creer");
    await page.getByLabel("Prénom et nom").fill(ORGA.name);
    await page.getByLabel("Adresse e-mail").fill(ORGA.email);
    await page.getByLabel("Mot de passe").fill("abcdefghij");
    await page.locator('input[name="terms"]').check();
    await page.getByRole("button", { name: "Créer mon compte" }).click();
    await expect(page.locator("p[role=alert]")).toContainText("au moins une lettre et un chiffre");
    await page.getByLabel("Mot de passe").fill(ORGA.password);
    await page.locator('input[name="terms"]').check();
    await page.getByRole("button", { name: "Créer mon compte" }).click();
    await expect(page).toHaveURL(/\/creer/);
  });

  test("création d'une cagnotte avec photo : envoyée en validation, non publique", async ({ page }) => {
    await login(page, ORGA.email, ORGA.password);
    await page.goto("/creer");
    await page.getByLabel("Prénom et nom").first().fill(DECEASED);
    await page.locator('input[name="photo"]').setInputFiles(path.join(__dirname, "photo.jpg"));
    await page.getByLabel("Titre de la cagnotte").fill(`Soutenir la famille de Robert`);
    await page.getByLabel("Texte de présentation").fill("Robert était un père et un grand-père aimant, toujours présent pour les siens. Nous voulons entourer sa famille.");
    await page.getByLabel("Raison principale").selectOption("FUNERAL");
    await page.getByLabel("Utilisation prévue des fonds").fill("Régler les frais d’obsèques de Robert.");
    await page.getByLabel("Objectif").fill("2000");
    await page.getByLabel("Votre lien avec le défunt ou la famille").fill("Fille");
    await page.getByLabel("Téléphone", { exact: true }).first().fill("06 11 22 33 44");
    await page.getByLabel("Je suis moi-même le bénéficiaire").check();
    await page.getByLabel("Lien avec le défunt", { exact: true }).fill("Fille");
    await page.locator('input[name="beneficiaryConsent"]').check();
    await page.locator('input[name="honor"]').check();
    await page.getByRole("button", { name: "Envoyer pour validation" }).click();
    await expect(page.getByText("votre cagnotte a bien été créée")).toBeVisible();
    await expect(page.getByText("En attente de validation").first()).toBeVisible();
    const href = await page.getByRole("link", { name: "Aperçu de la page" }).getAttribute("href");
    slug = href!.split("/").pop()!;
    expect(slug).toMatch(/^robert-durand/);
    await logout(page);
    const r = await page.goto(`/cagnotte/${slug}`);
    expect(r!.status()).toBe(404);
  });

  test("admin : validation, vérification du bénéficiaire, journal", async ({ page }) => {
    await login(page, ADMIN.email, ADMIN.password);
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByText("En attente de validation").first()).toBeVisible();
    await page.goto("/admin/cagnottes?statut=PENDING");
    await page.getByRole("row", { name: new RegExp(DECEASED) }).getByRole("link", { name: "Gérer" }).click();
    await page.getByRole("button", { name: "Valider et publier" }).click();
    await expect(page.getByText("En ligne").first()).toBeVisible();
    await page.getByRole("button", { name: "Marquer vérifié" }).click();
    await expect(page.getByText("Vérifié", { exact: true }).first()).toBeVisible();
    await page.goto("/admin/journal");
    await expect(page.getByText("fundraiser.approve").first()).toBeVisible();
    await expect(page.getByText("fundraiser.verification").first()).toBeVisible();
  });

  test("donateur : détail des frais, paiement simulé, merci, message publié, anonymat", async ({ page }) => {
    await page.goto(`/cagnotte/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Soutenir la famille de Robert");
    await expect(page.getByText("Bénéficiaire vérifié")).toBeVisible();
    await expect(page.locator('img[alt^="Portrait de"]')).toBeVisible();
    await page.getByRole("link", { name: "Participer à la cagnotte" }).first().click();
    await expect(page).toHaveURL(/participer/);
    await expect(page.getByLabel("Publicité")).toHaveCount(0); // aucune pub pendant le paiement
    await page.getByLabel("Montant libre").fill("100");
    await expect(page.getByText("− 6,60 €")).toBeVisible();
    await expect(page.getByText("93,40 €")).toBeVisible();
    await page.getByLabel("Prénom et nom").fill("Bernard Donateur");
    await page.getByLabel("E-mail").fill("bernard@example.org");
    await page.getByLabel("Un mot pour la famille").fill("Toutes nos pensées.");
    await page.getByLabel("Masquer mon nom sur la page publique").check();
    await page.locator('input[name="accept"]').check();
    await page.getByRole("button", { name: /Participer · 100,00/ }).click();
    await expect(page.getByText("Environnement de test")).toBeVisible();
    await page.getByRole("button", { name: "Simuler un paiement accepté" }).click();
    await expect(page.getByRole("heading", { name: "Merci du fond du cœur." })).toBeVisible();
    await expect(page.getByText("93,40 €")).toBeVisible();
    await expect(page.getByLabel("Publicité")).toHaveCount(0);
    await page.goto(`/cagnotte/${slug}`);
    await expect(page.getByText("100 €").filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText("Toutes nos pensées.")).toBeVisible();
    await expect(page.getByText("Bernard Donateur")).toHaveCount(0);
    await expect(page.getByText("Anonyme").first()).toBeVisible();
  });

  test("donateur : paiement refusé, rien n'est comptabilisé", async ({ page }) => {
    await page.goto(`/cagnotte/${slug}/participer`);
    await page.getByLabel("Montant libre").fill("30");
    await page.getByLabel("Prénom et nom").fill("Test Echec");
    await page.getByLabel("E-mail").fill("echec@example.org");
    await page.locator('input[name="accept"]').check();
    await page.getByRole("button", { name: /Participer · 30/ }).click();
    await page.getByRole("button", { name: "Simuler un paiement refusé" }).click();
    await expect(page.getByText("Le paiement n’a pas abouti")).toBeVisible();
    await page.goto(`/cagnotte/${slug}`);
    await expect(page.getByText("Test Echec")).toHaveCount(0);
  });

  test("montant hors limites refusé", async ({ page }) => {
    await page.goto(`/cagnotte/${slug}/participer`);
    await page.getByLabel("Montant libre").fill("2");
    await expect(page.getByRole("button", { name: "Participer", exact: true })).toBeDisabled();
  });

  test("visiteur : message de soutien et signalement", async ({ page }) => {
    await page.goto(`/cagnotte/${slug}`);
    await page.getByPlaceholder("Un mot pour la famille…").fill("Avec toute notre affection.");
    await page.getByPlaceholder("Votre nom").fill("Les voisins");
    await page.getByRole("button", { name: "Publier le message" }).click();
    await expect(page.getByText("votre message a été publié")).toBeVisible();
    await page.getByText("Signaler cette cagnotte").click();
    await page.locator('select[name="reason"]').selectOption("FAKE");
    await page.getByPlaceholder("Décrivez ce qui vous semble problématique").fill("Test de signalement automatisé.");
    await page.getByRole("button", { name: "Envoyer le signalement" }).click();
    await expect(page.getByText("Votre signalement a été transmis")).toBeVisible();
  });

  test("organisateur : suivi, modification, export, reversement, clôture", async ({ page }) => {
    await login(page, ORGA.email, ORGA.password);
    await page.goto("/espace");
    await page.getByText("Soutenir la famille de Robert").click();
    await expect(page.getByText("100,00 €").first()).toBeVisible();
    await expect(page.getByText("6,60 €").first()).toBeVisible();
    await expect(page.getByText("Bernard Donateur")).toBeVisible();
    await page.getByLabel("Titre").fill("Soutenir la famille de Robert Durand");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Modifications enregistrées")).toBeVisible();
    const csv = await page.request.get(page.url().split("?")[0] + "/export");
    expect(csv.status()).toBe(200);
    expect(await csv.text()).toContain("Bernard Donateur");
    await page.getByRole("button", { name: /Demander le reversement de 93,40/ }).click();
    await expect(page.getByText("Demandé")).toBeVisible();
    const data = await page.request.get("/espace/donnees/export");
    expect((await data.json()).user.email).toBe(ORGA.email);
    await page.getByRole("button", { name: "Demander la clôture" }).click();
    await expect(page.getByText("Clôture demandée").first()).toBeVisible();
  });

  test("organisateur : ne peut pas accéder à l'administration ni aux cagnottes d'autrui", async ({ page }) => {
    await login(page, ORGA.email, ORGA.password);
    await page.goto("/admin");
    await expect(page).toHaveURL("/");
    const r = await page.request.get("/admin/export/transactions");
    expect(r.status()).toBe(403);
  });

  test("admin : reversement, modération, publicité, commission, exports", async ({ page }) => {
    await login(page, ADMIN.email, ADMIN.password);
    await page.goto("/admin/reversements");
    const row = page.getByRole("row", { name: new RegExp(DECEASED) });
    await row.getByRole("button", { name: "Lancer" }).click();
    await page.getByRole("row", { name: new RegExp(DECEASED) }).getByRole("button", { name: "Marquer versé" }).click();
    await expect(page.getByRole("row", { name: new RegExp(DECEASED) }).getByText("Versé")).toBeVisible();

    await page.goto("/admin/moderation");
    await page.getByRole("row", { name: /Test de signalement/ }).getByRole("button", { name: "Traité" }).click();
    await page.getByRole("row", { name: /Avec toute notre affection\./ }).getByRole("button", { name: "Masquer" }).click();
    await page.goto(`/cagnotte/${slug}`);
    await expect(page.getByText("Avec toute notre affection.")).toHaveCount(0);

    await page.goto("/admin/publicites");
    await page.getByLabel("Texte de l’annonce").fill("Annonce de test e2e");
    await page.getByLabel("Annonceur").fill("Annonceur Test");
    await page.getByLabel("Lien externe (https://…)").fill("https://example.org/test");
    await page.getByLabel("Emplacement").selectOption("PARTNERS");
    await page.getByRole("button", { name: "Ajouter la publicité" }).click();
    await expect(page.getByText("Annonce de test e2e")).toBeVisible();
    await page.goto("/partenaires");
    await expect(page.getByText("Annonceur Test")).toBeVisible();

    await page.goto("/admin/parametres");
    await page.getByLabel("Taux de commission de la plateforme (%)").fill("5");
    await page.getByRole("button", { name: "Enregistrer les paramètres" }).click();
    await expect(page.getByText("Paramètres enregistrés")).toBeVisible();
    await page.goto("/frais");
    await expect(page.getByText("5 %").first()).toBeVisible();
    await page.goto("/admin/parametres");
    await page.getByLabel("Taux de commission de la plateforme (%)").fill("6,6");
    await page.getByRole("button", { name: "Enregistrer les paramètres" }).click();
    await expect(page.getByText("Paramètres enregistrés")).toBeVisible();

    for (const t of ["transactions", "commissions", "reversements", "cagnottes"]) {
      const r = await page.request.get(`/admin/export/${t}`);
      expect(r.status()).toBe(200);
    }
    await page.goto("/admin");
    await expect(page.getByText("Commissions générées")).toBeVisible();

    await page.goto(`/admin/cagnottes`);
    await page.getByRole("row", { name: new RegExp(DECEASED) }).getByRole("link", { name: "Gérer" }).click();
    await page.getByRole("button", { name: "Suspendre la collecte" }).click();
    await expect(page.getByText("Suspendue").first()).toBeVisible();
  });

  test("sécurité : verrouillage après 5 échecs de connexion, en-têtes de sécurité", async ({ page }) => {
    for (let i = 0; i < 5; i++) await login(page, ORGA.email, "mauvais-mdp-1", false);
    await login(page, ORGA.email, ORGA.password, false);
    await expect(page.locator("p[role=alert]")).toContainText("verrouillé");
    const r = await page.request.get("/");
    expect(r.headers()["x-frame-options"]).toBe("DENY");
    expect(r.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  });

  test("pages légales et de contenu accessibles", async ({ page }) => {
    for (const p of ["/mentions-legales", "/cgu", "/confidentialite", "/cookies", "/conditions-de-collecte", "/frais", "/securite", "/partenaires", "/cagnottes", "/contact"]) {
      const r = await page.goto(p);
      expect(r!.status(), p).toBe(200);
    }
  });
});
