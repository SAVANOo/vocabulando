import { buildQuizBlank, type TrackCategory } from "@vocabulando/domain";
import type { MobileWordEntry } from "../data/mobileLexicon";

export interface NotificationContentPayload {
  title: string;
  body: string;
  data: {
    wordId: string;
    word: string;
    kind?: "word" | "quiz";
    correctOption?: "a" | "b";
    optionA?: string;
    optionB?: string;
    explanation?: string;
  };
}

export interface SelectNotificationWordsOptions {
  days?: number;
  studiedIds?: string[];
  dueWordIds?: string[];
  tracks?: TrackCategory[];
  seedDate?: Date;
}

export interface ReminderSlot {
  date: Date;
  slot: "primary" | "secondary";
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function deterministicSort<T extends { id: string }>(items: T[], seedKey: string): T[] {
  return [...items].sort((a, b) => hashSeed(`${seedKey}:${a.id}`) - hashSeed(`${seedKey}:${b.id}`));
}

/**
 * Seleciona até `days` palavras distintas para notificações diárias, priorizando:
 * 1) palavras pendentes de revisão SRS; 2) inéditas nas trilhas do usuário;
 * 3) demais inéditas; 4) fallback para já estudadas se o acervo local se esgotar.
 */
export function selectDailyNotificationWords(
  candidates: MobileWordEntry[],
  options: SelectNotificationWordsOptions = {},
): MobileWordEntry[] {
  const days = Math.max(1, Math.min(30, options.days ?? 14));
  const studiedSet = new Set(options.studiedIds ?? []);
  const dueSet = new Set(options.dueWordIds ?? []);
  const trackSet = options.tracks && options.tracks.length > 0 ? new Set(options.tracks) : null;
  const seedKey = (options.seedDate ?? new Date()).toISOString().slice(0, 10);

  const dueBucket: MobileWordEntry[] = [];
  const trackUnstudiedBucket: MobileWordEntry[] = [];
  const otherUnstudiedBucket: MobileWordEntry[] = [];
  const studiedFallbackBucket: MobileWordEntry[] = [];

  const seenIds = new Set<string>();
  for (const item of candidates) {
    if (!item?.id || seenIds.has(item.id)) continue;
    seenIds.add(item.id);

    if (dueSet.has(item.id)) {
      dueBucket.push(item);
    } else if (!studiedSet.has(item.id)) {
      if (!trackSet || trackSet.has(item.category)) {
        trackUnstudiedBucket.push(item);
      } else {
        otherUnstudiedBucket.push(item);
      }
    } else {
      studiedFallbackBucket.push(item);
    }
  }

  const ordered = [
    ...deterministicSort(dueBucket, `${seedKey}:due`),
    ...deterministicSort(trackUnstudiedBucket, `${seedKey}:track`),
    ...deterministicSort(otherUnstudiedBucket, `${seedKey}:other`),
    ...deterministicSort(studiedFallbackBucket, `${seedKey}:fallback`),
  ];

  return ordered.slice(0, days);
}

/**
 * Formata uma notificação educativa completa (palavra, pronúncia/parônimo,
 * definição e frase de exemplo) para aprendizado direto sem abrir o app.
 */
export function buildWordNotificationContent(word: MobileWordEntry): NotificationContentPayload {
  const title = word.paronym
    ? `Parônimo: ${word.word} × ${word.paronym.other}`
    : word.ipa
      ? `${word.word} (${word.ipa})`
      : `${word.word} • ${word.pos}`;

  const parts = [word.definition.trim()];
  if (word.example?.trim()) {
    parts.push(`Ex.: "${word.example.trim()}"`);
  }
  if (word.paronym?.diff?.trim()) {
    parts.push(`Dica: ${word.paronym.diff.trim()}`);
  } else if (word.synonyms.length > 0 && parts.join("\n").length < 180) {
    const syns = word.synonyms
      .slice(0, 2)
      .map((s) => s.word)
      .join(", ");
    if (syns) parts.push(`Sin.: ${syns}`);
  }

  return {
    title,
    body: parts.join("\n"),
    data: {
      wordId: word.id,
      word: word.word,
      kind: "word",
    },
  };
}

/**
 * Monta um micro-quiz de lacuna/parônimo para responder direto na notificação
 * usando os botões A e B.
 */
export function buildQuizNotificationContent(
  word: MobileWordEntry,
  allCandidates: MobileWordEntry[],
  seedKey = word.id,
): NotificationContentPayload {
  const blank = buildQuizBlank(word.example, word.word, word.definition);
  const distractorPool = allCandidates.filter(
    (c) => c.id !== word.id && c.word.toLowerCase() !== word.word.toLowerCase(),
  );
  const sameCategory = distractorPool.filter((c) => c.category === word.category);
  const pool = sameCategory.length > 0 ? sameCategory : distractorPool;

  const distractorWord = word.paronym?.other
    ? word.paronym.other
    : pool.length > 0
      ? pool[hashSeed(`${seedKey}:dist`) % pool.length]!.word
      : "eloquência";

  const correctIsA = hashSeed(`${seedKey}:pos`) % 2 === 0;
  const optionA = correctIsA ? word.word : distractorWord;
  const optionB = correctIsA ? distractorWord : word.word;
  const correctOption: "a" | "b" = correctIsA ? "a" : "b";

  const title = word.paronym
    ? `Desafio de Parônimo • ${optionA} ou ${optionB}?`
    : "Desafio rápido • Complete a frase";

  const body = `${blank.prompt}\n\nA) ${optionA}   •   B) ${optionB}`;

  return {
    title,
    body,
    data: {
      wordId: word.id,
      word: word.word,
      kind: "quiz",
      correctOption,
      optionA,
      optionB,
      explanation: word.paronym?.diff ?? word.definition,
    },
  };
}

/**
 * Calcula os próximos `days` horários locais exatos para agendamento.
 */
export function computeNextReminderDates(
  hour: number,
  days = 14,
  now = new Date(),
): Date[] {
  const safeHour = Math.max(0, Math.min(23, Math.floor(hour)));
  const safeDays = Math.max(1, Math.min(30, days));
  const first = new Date(now.getFullYear(), now.getMonth(), now.getDate(), safeHour, 0, 0, 0);
  if (first.getTime() <= now.getTime() + 60_000) {
    first.setDate(first.getDate() + 1);
  }

  const dates: Date[] = [];
  for (let i = 0; i < safeDays; i += 1) {
    const d = new Date(first);
    d.setDate(first.getDate() + i);
    dates.push(d);
  }
  return dates;
}

/**
 * Calcula slots de notificação (1x ou 2x ao dia) ordenados cronologicamente.
 */
export function computeReminderSlots(
  primaryHour: number,
  secondaryHour: number,
  frequency: 1 | 2,
  days = 14,
  now = new Date(),
): ReminderSlot[] {
  const primaryDates = computeNextReminderDates(primaryHour, days, now).map((date) => ({
    date,
    slot: "primary" as const,
  }));

  if (frequency !== 2 || Math.floor(secondaryHour) === Math.floor(primaryHour)) {
    return primaryDates;
  }

  const secondaryDates = computeNextReminderDates(secondaryHour, days, now).map((date) => ({
    date,
    slot: "secondary" as const,
  }));

  return [...primaryDates, ...secondaryDates].sort(
    (a, b) => a.date.getTime() - b.date.getTime(),
  );
}
