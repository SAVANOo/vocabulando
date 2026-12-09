import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { TrackCategory } from "@vocabulando/domain";
import { MOBILE_LEXICON, type MobileWordEntry } from "../data/mobileLexicon";
import {
  buildQuizNotificationContent,
  buildWordNotificationContent,
  computeReminderSlots,
  selectDailyNotificationWords,
} from "./notificationContent";

export const DAILY_WORD_CATEGORY_ID = "daily-word";
export const DAILY_QUIZ_CATEGORY_ID = "daily-quiz";
export const DAILY_WORD_CHANNEL_ID = "daily-word-learning";
export const NOTIFICATION_ACTION_MARK_KNOWN = "mark_known";
export const NOTIFICATION_ACTION_SAVE_WORD = "save_word";
export const NOTIFICATION_ACTION_QUIZ_A = "quiz_opt_a";
export const NOTIFICATION_ACTION_QUIZ_B = "quiz_opt_b";

export interface ScheduleWordRemindersOptions {
  hour?: number;
  secondaryHour?: number;
  frequency?: 1 | 2;
  days?: number;
  candidates?: MobileWordEntry[];
  studiedIds?: string[];
  dueWordIds?: string[];
  tracks?: TrackCategory[];
  requestPermission?: boolean;
}

let categoryConfigured = false;

export async function ensureNotificationSetup(): Promise<void> {
  if (categoryConfigured) return;
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(DAILY_WORD_CHANNEL_ID, {
        name: "Palavra do Dia & Desafios",
        importance: Notifications.AndroidImportance.DEFAULT,
        description: "Lembretes diários com palavras, exemplos e micro-quizzes para aprender direto na notificação.",
      });
    }
    await Notifications.setNotificationCategoryAsync(DAILY_WORD_CATEGORY_ID, [
      {
        identifier: NOTIFICATION_ACTION_MARK_KNOWN,
        buttonTitle: "Já sei ✓",
        options: { opensAppToForeground: false },
      },
      {
        identifier: NOTIFICATION_ACTION_SAVE_WORD,
        buttonTitle: "Salvar ★",
        options: { opensAppToForeground: false },
      },
    ]);
    await Notifications.setNotificationCategoryAsync(DAILY_QUIZ_CATEGORY_ID, [
      {
        identifier: NOTIFICATION_ACTION_QUIZ_A,
        buttonTitle: "Responder A",
        options: { opensAppToForeground: false },
      },
      {
        identifier: NOTIFICATION_ACTION_QUIZ_B,
        buttonTitle: "Responder B",
        options: { opensAppToForeground: false },
      },
    ]);
    categoryConfigured = true;
  } catch {
    // Ignora em ambientes sem suporte nativo
  }
}

async function hasNotificationPermission(requestPermission: boolean): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  if (!requestPermission) return false;
  const req = await Notifications.requestPermissionsAsync();
  return req.status === "granted";
}

/**
 * Agenda uma fila rolante de 14 dias (1x ou 2x ao dia) alternando Palavra do Dia
 * e Micro-Quiz interativo para aprendizado direto na barra de notificações.
 */
export async function scheduleDailyWordReminder(
  hourOrOptions: number | ScheduleWordRemindersOptions = 9,
): Promise<number> {
  const opts: ScheduleWordRemindersOptions =
    typeof hourOrOptions === "number" ? { hour: hourOrOptions, requestPermission: true } : hourOrOptions;
  const hour = opts.hour ?? 9;
  const secondaryHour = opts.secondaryHour ?? 19;
  const frequency = opts.frequency ?? 1;
  const days = opts.days ?? 14;
  const requestPermission = opts.requestPermission ?? false;

  try {
    const allowed = await hasNotificationPermission(requestPermission);
    if (!allowed) return 0;

    await ensureNotificationSetup();
    await Notifications.cancelAllScheduledNotificationsAsync();

    const pool = opts.candidates && opts.candidates.length > 0 ? opts.candidates : MOBILE_LEXICON;
    const slots = computeReminderSlots(hour, secondaryHour, frequency, days);
    const words = selectDailyNotificationWords(pool, {
      days: Math.min(30, slots.length),
      studiedIds: opts.studiedIds,
      dueWordIds: opts.dueWordIds,
      tracks: opts.tracks,
    });

    let scheduled = 0;
    for (let i = 0; i < slots.length; i += 1) {
      const slotInfo = slots[i];
      const word = words[i % words.length];
      if (!slotInfo || !word) continue;

      const isQuiz =
        frequency === 2 ? slotInfo.slot === "secondary" : i % 2 === 1;

      const content = isQuiz
        ? buildQuizNotificationContent(word, pool, `${word.id}:${i}`)
        : buildWordNotificationContent(word);

      await Notifications.scheduleNotificationAsync({
        content: {
          title: content.title,
          body: content.body,
          data: content.data,
          categoryIdentifier: isQuiz ? DAILY_QUIZ_CATEGORY_ID : DAILY_WORD_CATEGORY_ID,
          ...(Platform.OS === "android" ? { channelId: DAILY_WORD_CHANNEL_ID } : {}),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: slotInfo.date,
        },
      });
      scheduled += 1;
    }

    return scheduled;
  } catch {
    return 0;
  }
}

export async function sendTestWordNotification(
  word: MobileWordEntry,
  mode: "word" | "quiz" = "word",
  candidates: MobileWordEntry[] = MOBILE_LEXICON,
): Promise<boolean> {
  try {
    const allowed = await hasNotificationPermission(true);
    if (!allowed) return false;

    await ensureNotificationSetup();
    const content =
      mode === "quiz"
        ? buildQuizNotificationContent(word, candidates, `test:${word.id}`)
        : buildWordNotificationContent(word);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: content.title,
        body: content.body,
        data: content.data,
        categoryIdentifier: mode === "quiz" ? DAILY_QUIZ_CATEGORY_ID : DAILY_WORD_CATEGORY_ID,
        ...(Platform.OS === "android" ? { channelId: DAILY_WORD_CHANNEL_ID } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 2,
      },
    });
    return true;
  } catch {
    return false;
  }
}

export async function sendQuizFeedbackNotification(
  correct: boolean,
  word: string,
  explanation: string,
): Promise<void> {
  try {
    const allowed = await hasNotificationPermission(false);
    if (!allowed) return;

    await ensureNotificationSetup();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: correct ? `Acertou! "${word}" (+15 XP)` : `Quase! A certa era "${word}"`,
        body: explanation,
        ...(Platform.OS === "android" ? { channelId: DAILY_WORD_CHANNEL_ID } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 1,
      },
    });
  } catch {
    // Ignora silenciosamente
  }
}
