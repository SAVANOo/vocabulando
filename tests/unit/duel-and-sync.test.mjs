import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  decodeDuelChallenge,
  encodeDuelChallenge,
} from "../../packages/domain/src/index.ts";
import { createGuestUser, openDatabase, syncUserRichState } from "../../apps/api/src/db.mjs";

test("encodeDuelChallenge e decodeDuelChallenge fazem round-trip e rejeitam código inválido", () => {
  const code = encodeDuelChallenge({
    challengerName: "Sávio",
    wordIds: ["perspicacia", "resiliencia", "ubicuo", "magnanimo", "efemero"],
    challengerScore: 4,
    createdAt: "2026-12-09T12:00:00.000Z",
  });
  assert.ok(code.startsWith("VOC-"));

  const fromRaw = decodeDuelChallenge(code);
  assert.ok(fromRaw);
  assert.equal(fromRaw.challengerName, "Sávio");
  assert.equal(fromRaw.challengerScore, 4);
  assert.equal(fromRaw.wordIds.length, 5);

  const fromDeepLink = decodeDuelChallenge(`vocabulando://duel?c=${code}`);
  assert.ok(fromDeepLink);
  assert.deepEqual(fromDeepLink.wordIds, fromRaw.wordIds);

  assert.equal(decodeDuelChallenge("VOC-invalido-123"), null);
  assert.equal(decodeDuelChallenge(""), null);
});

test("syncUserRichState converge habit, preferredReminderHour e collections no SQLite", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vocab-sync-"));
  const dbPath = path.join(tmpDir, "test.db");
  const db = openDatabase(dbPath);
  try {
    const guestId = crypto.randomUUID();
    createGuestUser(db, guestId);
    const updated = syncUserRichState(db, guestId, {
      preferredReminderHour: 20,
      habit: { totalXp: 140, currentStreak: 5, freezeShields: 2 },
      collections: [
        {
          id: "col-enem",
          name: "Redação ENEM",
          wordIds: ["perspicacia", "resiliencia"],
          createdAt: "2026-12-09T10:00:00.000Z",
        },
      ],
    });
    assert.ok(updated);
    assert.equal(updated.habit.totalXp, 140);
    assert.equal(updated.habit.currentStreak, 5);
    assert.equal(updated.habit.freezeShields, 2);
    assert.equal(updated.user.preferences.preferredReminderHour, 20);
    const enemCol = updated.collections.find((c) => c.id === "col-enem");
    assert.ok(enemCol);
    assert.deepEqual(enemCol.wordIds, ["perspicacia", "resiliencia"]);
  } finally {
    db.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
