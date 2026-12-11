import test from "node:test";
import assert from "node:assert/strict";
import { getActiveSeason, getEasterDate, isChristmasSeason } from "../../packages/domain/src/index.ts";

test("getEasterDate calcula Páscoa Gregoriana corretamente para 2026 e 2027", () => {
  const e2026 = getEasterDate(2026);
  assert.equal(e2026.getFullYear(), 2026);
  assert.equal(e2026.getMonth(), 3); // Abril
  assert.equal(e2026.getDate(), 5);

  const e2027 = getEasterDate(2027);
  assert.equal(e2027.getFullYear(), 2027);
  assert.equal(e2027.getMonth(), 2); // Março
  assert.equal(e2027.getDate(), 28);
});

test("getActiveSeason respeita limites exatos das 6 datas e retorna null fora delas", () => {
  // Natal: 1 Dez – 29 Dez
  assert.equal(getActiveSeason(new Date(2026, 10, 30)), null, "30 Nov -> null");
  assert.equal(getActiveSeason(new Date(2026, 11, 1)), "christmas", "1 Dez -> christmas");
  assert.equal(getActiveSeason(new Date(2026, 11, 25)), "christmas", "25 Dez -> christmas");
  assert.equal(getActiveSeason(new Date(2026, 11, 29)), "christmas", "29 Dez -> christmas");

  // Ano Novo: 30 Dez – 6 Jan
  assert.equal(getActiveSeason(new Date(2026, 11, 30)), "new-year", "30 Dez -> new-year");
  assert.equal(getActiveSeason(new Date(2027, 0, 1)), "new-year", "1 Jan -> new-year");
  assert.equal(getActiveSeason(new Date(2027, 0, 6)), "new-year", "6 Jan -> new-year");
  assert.equal(getActiveSeason(new Date(2027, 0, 7)), null, "7 Jan -> null");

  // Carnaval 2026 (Páscoa 5 Abr -> -51d = 13 Fev, -46d = 18 Fev)
  assert.equal(getActiveSeason(new Date(2026, 1, 12)), null, "12 Fev 2026 -> null");
  assert.equal(getActiveSeason(new Date(2026, 1, 13)), "carnival", "13 Fev 2026 -> carnival");
  assert.equal(getActiveSeason(new Date(2026, 1, 17)), "carnival", "17 Fev 2026 -> carnival");
  assert.equal(getActiveSeason(new Date(2026, 1, 18)), "carnival", "18 Fev 2026 -> carnival");
  assert.equal(getActiveSeason(new Date(2026, 1, 19)), null, "19 Fev 2026 -> null");

  // Carnaval 2027 (Páscoa 28 Mar -> -51d = 5 Fev, -46d = 10 Fev)
  assert.equal(getActiveSeason(new Date(2027, 1, 4)), null, "4 Fev 2027 -> null");
  assert.equal(getActiveSeason(new Date(2027, 1, 5)), "carnival", "5 Fev 2027 -> carnival");
  assert.equal(getActiveSeason(new Date(2027, 1, 10)), "carnival", "10 Fev 2027 -> carnival");
  assert.equal(getActiveSeason(new Date(2027, 1, 11)), null, "11 Fev 2027 -> null");

  // Páscoa 2026 (5 Abr -> 2 Abr a 6 Abr)
  assert.equal(getActiveSeason(new Date(2026, 3, 1)), null, "1 Abr 2026 -> null");
  assert.equal(getActiveSeason(new Date(2026, 3, 2)), "easter", "2 Abr 2026 -> easter");
  assert.equal(getActiveSeason(new Date(2026, 3, 5)), "easter", "5 Abr 2026 -> easter");
  assert.equal(getActiveSeason(new Date(2026, 3, 6)), "easter", "6 Abr 2026 -> easter");
  assert.equal(getActiveSeason(new Date(2026, 3, 7)), null, "7 Abr 2026 -> null");

  // Páscoa 2027 (28 Mar -> 25 Mar a 29 Mar)
  assert.equal(getActiveSeason(new Date(2027, 2, 24)), null, "24 Mar 2027 -> null");
  assert.equal(getActiveSeason(new Date(2027, 2, 25)), "easter", "25 Mar 2027 -> easter");
  assert.equal(getActiveSeason(new Date(2027, 2, 29)), "easter", "29 Mar 2027 -> easter");
  assert.equal(getActiveSeason(new Date(2027, 2, 30)), null, "30 Mar 2027 -> null");

  // São João / Junina: 12 Jun – 29 Jun
  assert.equal(getActiveSeason(new Date(2026, 5, 11)), null, "11 Jun -> null");
  assert.equal(getActiveSeason(new Date(2026, 5, 12)), "junina", "12 Jun -> junina");
  assert.equal(getActiveSeason(new Date(2026, 5, 24)), "junina", "24 Jun -> junina");
  assert.equal(getActiveSeason(new Date(2026, 5, 29)), "junina", "29 Jun -> junina");
  assert.equal(getActiveSeason(new Date(2026, 5, 30)), null, "30 Jun -> null");

  // Halloween: 25 Out – 2 Nov
  assert.equal(getActiveSeason(new Date(2026, 9, 24)), null, "24 Out -> null");
  assert.equal(getActiveSeason(new Date(2026, 9, 25)), "halloween", "25 Out -> halloween");
  assert.equal(getActiveSeason(new Date(2026, 9, 31)), "halloween", "31 Out -> halloween");
  assert.equal(getActiveSeason(new Date(2026, 10, 2)), "halloween", "2 Nov -> halloween");
  assert.equal(getActiveSeason(new Date(2026, 10, 3)), null, "3 Nov -> null");
});

test("getActiveSeason suporta override via query string e isChristmasSeason reflete christmas", () => {
  const neutralDate = new Date(2026, 7, 15);
  assert.equal(getActiveSeason(neutralDate, ""), null);
  assert.equal(getActiveSeason(neutralDate, "?season=carnival"), "carnival");
  assert.equal(getActiveSeason(neutralDate, "?season=junina"), "junina");
  assert.equal(getActiveSeason(neutralDate, "?season=halloween"), "halloween");
  assert.equal(getActiveSeason(new Date(2026, 11, 11), "?season=off"), null);
  assert.equal(isChristmasSeason(new Date(2026, 11, 11), ""), true);
  assert.equal(isChristmasSeason(new Date(2026, 11, 11), "?season=new-year"), false);
  assert.equal(isChristmasSeason(neutralDate, "?season=christmas"), true);
});
