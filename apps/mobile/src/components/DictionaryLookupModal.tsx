import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MOBILE_LEXICON } from "../data/mobileLexicon";
import { queryLocalLexicon } from "../storage/localDb";
import type { VocabPalette } from "../theme/palettes";
import { typography } from "../theme/typography";
import { AppIcon } from "./AppIcon";
import { BrandLogoAnimated } from "./BrandLogoAnimated";
import { LexiconSkeleton } from "./LexiconSkeleton";

function normalizeTerm(t: string): string {
  return t.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

const INITIAL_SUGGESTIONS = ["serendipidade", "efêmero", "resiliência", "ubíquo"];

interface LookupResult {
  word: string;
  found: boolean;
  phoneticIpa: string;
  definitions: string[];
  synonyms: string[];
  etymology: string;
  source: string;
}

interface Props {
  visible: boolean;
  palette: VocabPalette;
  apiBaseUrl: string;
  initialQuery?: string;
  onClose: () => void;
}

export function DictionaryLookupModal({
  visible,
  palette,
  apiBaseUrl,
  initialQuery,
  onClose,
}: Props) {
  const [prevInitial, setPrevInitial] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResult | null>(null);

  if (initialQuery !== prevInitial) {
    setPrevInitial(initialQuery);
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }

  async function search(overrideTerm?: string) {
    const clean = (overrideTerm ?? query).trim();
    if (clean.length < 2) return;
    if (overrideTerm) setQuery(overrideTerm);
    setLoading(true);
    setError(null);

    const norm = normalizeTerm(clean);
    const dbHits = queryLocalLexicon({ query: clean, limit: 5 });
    const localHit =
      dbHits.find((w) => normalizeTerm(w.word) === norm) ??
      dbHits[0] ??
      MOBILE_LEXICON.find((w) => normalizeTerm(w.word) === norm || normalizeTerm(w.id) === norm);
    if (localHit) {
      setResult({
        word: localHit.word,
        found: true,
        phoneticIpa: localHit.ipa,
        definitions: [localHit.definition],
        synonyms: localHit.synonyms.map((s) => s.word),
        etymology: localHit.etymology,
        source: "Acervo Vocabulando",
      });
      setLoading(false);
      return;
    }

    try {
      const authRes = await fetch(`${apiBaseUrl}/api/auth/guest`, { method: "POST" });
      if (!authRes.ok) throw new Error("Serviço indisponível");
      const { token } = (await authRes.json()) as { token: string };
      const res = await fetch(
        `${apiBaseUrl}/api/dictionary/lookup?word=${encodeURIComponent(clean)}&lang=pt-BR`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!res.ok) throw new Error("Falha ao consultar dicionário");
      setResult((await res.json()) as LookupResult);
    } catch {
      setError("Termo não encontrado no acervo local e sem conexão para consulta externa no momento.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.backdrop}
      >
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
              borderTopLeftRadius: palette.cardRadius,
              borderTopRightRadius: palette.cardRadius,
            },
          ]}
        >
          <View style={styles.top}>
            <Text style={[styles.title, { color: palette.text, fontFamily: typography.serif }]}>
              Consultar Dicionário
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar dicionário"
              style={styles.closeBtn}
              onPress={onClose}
            >
              <AppIcon name="close" size={18} color={palette.muted} />
            </Pressable>
          </View>

          <View style={styles.searchRow}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Digite uma palavra..."
              placeholderTextColor={palette.muted}
              returnKeyType="search"
              onSubmitEditing={() => void search()}
              style={[
                styles.input,
                {
                  backgroundColor: palette.bg,
                  borderColor: palette.border,
                  borderRadius: palette.innerRadius,
                  color: palette.text,
                },
              ]}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Buscar palavra"
              style={[styles.btn, { backgroundColor: palette.accent, borderRadius: palette.innerRadius }]}
              onPress={() => void search()}
            >
              {loading ? (
                <BrandLogoAnimated palette={palette} variant="inline" size={18} loop />
              ) : (
                <Text style={{ color: palette.accentInk, fontWeight: "700" }}>Buscar</Text>
              )}
            </Pressable>
          </View>

          {loading && <LexiconSkeleton palette={palette} rows={2} />}

          {error && <Text style={{ color: palette.danger, fontSize: 13 }}>{error}</Text>}

          {!loading && !result && !error && (
            <View style={{ gap: 8 }}>
              <Text style={{ color: palette.muted, fontSize: 12 }}>
                Sugestões para começar sua consulta:
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {INITIAL_SUGGESTIONS.map((term) => (
                  <Pressable
                    key={term}
                    accessibilityRole="button"
                    style={[
                      styles.suggestionChip,
                      {
                        backgroundColor: palette.surfaceAlt,
                        borderColor: palette.border,
                        borderRadius: palette.innerRadius,
                      },
                    ]}
                    onPress={() => void search(term)}
                  >
                    <Text style={{ color: palette.accent, fontSize: 13, fontWeight: "600" }}>
                      {term}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {!loading && result && (
            <ScrollView style={{ maxHeight: 280 }} contentContainerStyle={{ gap: 8 }}>
              <Text
                style={{
                  color: palette.text,
                  fontSize: 22,
                  fontWeight: "700",
                  fontFamily: typography.serif,
                }}
              >
                {result.word}{" "}
                <Text style={{ color: palette.accent, fontSize: 13, fontFamily: typography.mono }}>
                  {result.phoneticIpa}
                </Text>
              </Text>
              <Text style={{ color: palette.muted, fontSize: 12 }}>Fonte: {result.source}</Text>
              {result.found ? (
                <>
                  {result.definitions.map((d, i) => (
                    <Text key={i} style={{ color: palette.text, fontSize: 14, lineHeight: 20 }}>
                      · {d}
                    </Text>
                  ))}
                  {result.etymology ? (
                    <Text style={{ color: palette.muted, fontSize: 13 }}>
                      Origem: {result.etymology}
                    </Text>
                  ) : null}
                  {result.synonyms.length > 0 ? (
                    <Text style={{ color: palette.accent, fontSize: 13 }}>
                      Sinônimos: {result.synonyms.join(", ")}
                    </Text>
                  ) : null}
                </>
              ) : (
                <Text style={{ color: palette.muted, fontSize: 14 }}>
                  Palavra não encontrada nas fontes públicas.
                </Text>
              )}
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopWidth: 1,
    padding: 16,
    gap: 14,
  },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 19, fontWeight: "700" },
  closeBtn: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  searchRow: { flexDirection: "row", gap: 8 },
  input: { flex: 1, borderWidth: 1, minHeight: 44, paddingHorizontal: 12, paddingVertical: 10 },
  btn: { minWidth: 78, minHeight: 44, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" },
  suggestionChip: {
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
});
