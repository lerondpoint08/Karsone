import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
// Une base SQLite neuve par exécution (aucune donnée existante n’est modifiée ni effacée)
// E2E_PG_URL permet de jouer les mêmes tests sur une base PostgreSQL neuve (build:pg requis).
const PG = process.env.E2E_PG_URL;
const TEST_DB = PG ?? `file:./test-${Date.now()}.db`;
const prepare = PG ? "npx prisma migrate deploy --schema prisma/postgres/schema.prisma" : "npx prisma db push --skip-generate";
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, channel: "chrome", locale: "fr-FR", screenshot: "only-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
  ],
  webServer: {
    command: `${prepare} && npx tsx prisma/seed.ts && npx next start -p ${PORT}`,
    port: PORT,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_URL: TEST_DB,
      SESSION_SECRET: "test-secret-test-secret-test-secret-0123456789",
      ADMIN_EMAIL: "admin@test.local",
      ADMIN_PASSWORD: "Admin-Test-2026!",
      NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
      PAYMENTS_MODE: "simulation",
      UPLOAD_DIR: "./uploads-test",
    },
  },
});
