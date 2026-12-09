import test from "node:test";
import assert from "node:assert/strict";
import { MOBILE_LEXICON } from "../../apps/mobile/src/data/mobileLexicon.ts";
import {
  buildQuizNotificationContent,
  buildWordNotificationContent,
  computeNextReminderDates,
  computeReminderSlots,
  selectDailyNotificationWords,
} from "../../apps/mobile/src/utils/notificationContent.ts";

test("selectDailyNotificationWords seleciona 14 palavras distintas priorizando SRS due e trilhas", () => {
  const dueWordId = MOBILE_LEXICON[15].id;
  const studiedIds = [MOBILE_LEXICON[0].id, MOBILE_LEXICON[1].id];
  const selected = selectDailyNotificationWords(MOBILE_LEXICON, {
    days: 14,
    dueWordIds: [dueWordId],
    studiedIds,
    tracks: ["comunicacao-executiva"],
    seedDate: new Date("2026-12-09T12:00:00Z"),
  });

  assert.equal(selected.length, 14);
  assert.equal(selected[0].id, dueWordId);
  const uniqueIds = new Set(selected.map((w) => w.id));
  assert.equal(uniqueIds.size, 14);
});

test("buildWordNotificationContent inclui palavra, IPA/parônimo, definição e exemplo", () => {
  const regular = MOBILE_LEXICON[0];
  const regularContent = buildWordNotificationContent(regular);
  assert.ok(regularContent.title.includes(regular.word));
  assert.ok(regularContent.title.includes(regular.ipa));
  assert.ok(regularContent.body.includes(regular.definition));
  assert.ok(regularContent.body.includes(regular.example));
  assert.equal(regularContent.data.wordId, regular.id);

  const paronym = MOBILE_LEXICON.find((w) => Boolean(w.paronym));
  assert.ok(paronym);
  const paronymContent = buildWordNotificationContent(paronym);
  assert.ok(paronymContent.title.startsWith("Parônimo:"));
  assert.ok(paronymContent.body.includes(paronym.paronym.diff));
});

test("computeNextReminderDates agenda hoje se ainda não passou ou amanhã se já passou", () => {
  const morning = new Date(2026, 11, 9, 7, 30, 0);
  const datesSameDay = computeNextReminderDates(9, 3, morning);
  assert.equal(datesSameDay.length, 3);
  assert.equal(datesSameDay[0].getDate(), 9);
  assert.equal(datesSameDay[0].getHours(), 9);
  assert.equal(datesSameDay[1].getDate(), 10);

  const afternoon = new Date(2026, 11, 9, 14, 0, 0);
  const datesNextDay = computeNextReminderDates(9, 3, afternoon);
  assert.equal(datesNextDay[0].getDate(), 10);
  assert.equal(datesNextDay[0].getHours(), 9);
});

test("buildQuizNotificationContent gera lacuna _______ e opções A/B válidas", () => {
  const paronym = MOBILE_LEXICON.find((w) => Boolean(w.paronym));
  assert.ok(paronym);
  const quiz = buildQuizNotificationContent(paronym, MOBILE_LEXICON, "seed-1");
  assert.equal(quiz.data.kind, "quiz");
  assert.ok(quiz.body.includes("_______"));
  assert.ok(quiz.body.includes("A)"));
  assert.ok(quiz.body.includes("B)"));
  assert.ok(quiz.data.correctOption === "a" || quiz.data.correctOption === "b");
  const expectedWord = quiz.data.correctOption === "a" ? quiz.data.optionA : quiz.data.optionB;
  assert.equal(expectedWord, paronym.word);
});

test("computeReminderSlots suporta 1x e 2x ao dia em ordem cronológica", () => {
  const morning = new Date(2026, 11, 9, 7, 0, 0);
  const slots1x = computeReminderSlots(9, 19, 1, 3, morning);
  assert.equal(slots1x.length, 3);
  assert.ok(slots1x.every((s) => s.slot === "primary"));

  const slots2x = computeReminderSlots(9, 19, 2, 3, morning);
  assert.equal(slots2x.length, 6);
  for (let i = 1; i < slots2x.length; i += 1) {
    assert.ok(slots2x[i].date.getTime() > slots2x[i - 1].date.getTime());
  }
});
