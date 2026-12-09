import { NativeModules, Platform } from "react-native";
import type { MobileWordEntry } from "../data/mobileLexicon";
import type { ThemeMode } from "../theme/palettes";

interface VocabulandoWidgetNative {
  saveWidgetCache?: (jsonArrayString: string, themeMode: string) => Promise<boolean>;
  consumePendingWidgetActions?: () => Promise<{
    studiedIdsJson?: string;
    savedIdsJson?: string;
    sharedText?: string | null;
  } | null>;
}

/**
 * Grava lote de até 30 palavras do acervo local e tema atual no SharedPreferences nativo
 * para o Widget Android (Jetpack Glance). No Expo Go, retorna silenciosamente sem erro.
 */
export async function syncNativeWidgetCache(
  words: MobileWordEntry[],
  themeMode: ThemeMode = "day",
): Promise<boolean> {
  if (Platform.OS !== "android") return false;
  const mod = NativeModules.VocabulandoWidget as VocabulandoWidgetNative | undefined;
  if (!mod?.saveWidgetCache) return false;

  try {
    const payload = words.slice(0, 30).map((w, idx) => ({
      dayOffset: idx,
      id: w.id,
      word: w.word,
      phoneticIpa: w.ipa,
      shortDefinition: w.definition,
    }));
    return await mod.saveWidgetCache(JSON.stringify(payload), themeMode);
  } catch {
    return false;
  }
}

export async function consumeNativeWidgetActions(): Promise<{
  studiedIds: string[];
  savedIds: string[];
  sharedText: string | null;
}> {
  if (Platform.OS !== "android") {
    return { studiedIds: [], savedIds: [], sharedText: null };
  }
  const mod = NativeModules.VocabulandoWidget as VocabulandoWidgetNative | undefined;
  if (!mod?.consumePendingWidgetActions) {
    return { studiedIds: [], savedIds: [], sharedText: null };
  }

  try {
    const raw = await mod.consumePendingWidgetActions();
    const studiedIds = raw?.studiedIdsJson ? (JSON.parse(raw.studiedIdsJson) as string[]) : [];
    const savedIds = raw?.savedIdsJson ? (JSON.parse(raw.savedIdsJson) as string[]) : [];
    const sharedText = typeof raw?.sharedText === "string" && raw.sharedText.trim() ? raw.sharedText.trim() : null;
    return {
      studiedIds: Array.isArray(studiedIds) ? studiedIds : [],
      savedIds: Array.isArray(savedIds) ? savedIds : [],
      sharedText,
    };
  } catch {
    return { studiedIds: [], savedIds: [], sharedText: null };
  }
}
