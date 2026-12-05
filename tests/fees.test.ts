import { test } from "node:test";
import assert from "node:assert/strict";
import { computeFees, parseEuroInput, formatRate } from "../src/lib/money";
import { slugify } from "../src/lib/slug";
import { toCsv } from "../src/lib/csv";

test("commission de 6,6 % sur 1 000 € = 66 €", () => {
  const f = computeFees(100000, { commissionBps: 660, paymentFeeBps: 0, paymentFeeFixedCents: 0 });
  assert.equal(f.commissionCents, 6600);
  assert.equal(f.netCents, 93400);
});
test("frais de paiement additionnels", () => {
  const f = computeFees(5000, { commissionBps: 660, paymentFeeBps: 140, paymentFeeFixedCents: 25 });
  assert.deepEqual(f, { amountCents: 5000, commissionCents: 330, paymentFeeCents: 95, netCents: 4575 });
});
test("arrondi au centime", () => {
  assert.equal(computeFees(1234, { commissionBps: 660, paymentFeeBps: 0, paymentFeeFixedCents: 0 }).commissionCents, 81);
});
test("montant invalide refusé", () => {
  assert.throws(() => computeFees(0, { commissionBps: 660, paymentFeeBps: 0, paymentFeeFixedCents: 0 }));
});
test("saisie des montants", () => {
  assert.equal(parseEuroInput("12,50"), 1250);
  assert.equal(parseEuroInput("12.5 €"), 1250);
  assert.equal(parseEuroInput("1 000"), 100000);
  assert.equal(parseEuroInput("abc"), null);
  assert.equal(parseEuroInput("-5"), null);
  assert.equal(parseEuroInput("1,234"), null);
});
test("affichage du taux", () => assert.equal(formatRate(660), "6,6 %"));
test("slug", () => assert.equal(slugify("Famille Hélène  D'Arc !"), "famille-helene-d-arc"));
test("CSV : injection de formule neutralisée", () => {
  const csv = toCsv(["a"], [["=HYPERLINK(1)"]]);
  assert.ok(csv.includes("'=HYPERLINK"));
});
