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
import { MOBILE_LEXICON, type MobileWordEntry } from "../data/mobileLexicon";
import { queryLocalLexicon } from "../storage/localDb";
import type { VocabPalette } from "../theme/palettes";
import { typography } from "../theme/typography";
import { AppIcon } from "./AppIcon";

interface Props {
  visible: boolean;
  palette: VocabPalette;
  savedIds: string[];
  initialExcerpt?: string;
  onSaveWord: (wordId: string) => void;
  onClose: () => void;
}

export function ReadingImporterModal({
  visible,
  palette,
  savedIds,
  initialExcerpt,
  onSaveWord,
  onClose,
}: Props) {
  const [prevInitial, setPrevInitial] = useState(initialExcerpt);
  const [excerpt, setExcerpt] = useState(initialExcerpt ?? "");
  const [matches, setMatches] = useState<MobileWordEntry[]>([]);
  const [scanned, setScanned] = useState(false);

  if (initialExcerpt !== prevInitial) {
    setPrevInitial(initialExcerpt);
    if (initialExcerpt) {
      setExcerpt(initialExcerpt);
    }
  }

  function analyzeExcerpt() {
    const tokens = Array.from(
      new Set(
        excerpt
          .toLowerCase()
          .split(/[^a-záàâãéêíóôõúç]+/i)
          .filter((t) => t.length >= 4),
      ),
    ).slice(0, 25);

    const foundMap = new Map<string, MobileWordEntry>();
    for (const tok of tokens) {
      const dbHits = queryLocalLexicon({ query: tok, limit: 2 });
      for (const hit of dbHits) {
        if (hit.word.toLowerCase() === tok) {
          foundMap.set(hit.id, hit);
        }
      }
      const fallback = MOBILE_LEXICON.find((w) => w.word.toLowerCase() === tok);
      if (fallback) foundMap.set(fallback.id, fallback);
    }
    setMatches(Array.from(foundMap.values()));
    setScanned(true);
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
              backgroundColor: palette.bg,
              borderColor: palette.border,
              borderTopLeftRadius: palette.cardRadius,
              borderTopRightRadius: palette.cardRadius,
            },
          ]}
        >
          <View style={[styles.topBar, { borderBottomColor: palette.border }]}>
            <Text style={[styles.title, { color: palette.text, fontFamily: typography.serif }]}>
              Importar Trecho de Leitura
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar importador"
              onPress={onClose}
              style={styles.closeBtn}
            >
              <AppIcon name="close" size={18} color={palette.muted} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={{ color: palette.muted, fontSize: 13 }}>
              Cole um parágrafo de livro, artigo ou e-mail. Identificamos palavras do nosso acervo para você salvar e revisar.
            </Text>

            <TextInput
              accessibilityLabel="Cole seu texto aqui"
              placeholder="Cole aqui um trecho de leitura..."
              placeholderTextColor={palette.muted}
              multiline
              numberOfLines={4}
              value={excerpt}
              onChangeText={setExcerpt}
              style={[
                styles.input,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                  borderRadius: palette.innerRadius,
                  color: palette.text,
                },
              ]}
            />

            <Pressable
              accessibilityRole="button"
              style={[styles.btn, { backgroundColor: palette.accent, borderRadius: palette.innerRadius }]}
              onPress={analyzeExcerpt}
            >
              <Text style={{ color: palette.accentInk, fontWeight: "700" }}>
                Analisar palavras do trecho
              </Text>
            </Pressable>

            {scanned && matches.length === 0 && (
              <Text style={{ color: palette.muted, fontSize: 13 }}>
                Nenhuma palavra do catálogo identificada exatamente neste trecho. Tente outro parágrafo.
              </Text>
            )}

            {matches.map((item) => {
              const saved = savedIds.includes(item.id);
              return (
                <View
                  key={item.id}
                  style={[
                    styles.matchCard,
                    {
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                      borderRadius: palette.innerRadius,
                    },
                  ]}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text
                      style={{
                        color: palette.text,
                        fontSize: 16,
                        fontWeight: "700",
                        fontFamily: typography.serif,
                      }}
                    >
                      {item.word}
                    </Text>
                    <Text style={{ color: palette.muted, fontSize: 12 }}>{item.definition}</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    style={[
                      styles.saveChip,
                      {
                        backgroundColor: saved ? palette.accentSoft : palette.surfaceAlt,
                        borderColor: saved ? palette.accent : palette.border,
                        borderRadius: palette.innerRadius,
                      },
                    ]}
                    onPress={() => onSaveWord(item.id)}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      {saved && <AppIcon name="check" size={14} color={palette.accent} />}
                      <Text
                        style={{
                          color: saved ? palette.accent : palette.text,
                          fontSize: 12,
                          fontWeight: "700",
                        }}
                      >
                        {saved ? "Salva" : "Salvar"}
                      </Text>
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  sheet: { height: "86%", borderTopWidth: 1, overflow: "hidden" },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  title: { fontSize: 18, fontWeight: "700" },
  closeBtn: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  content: { padding: 16, gap: 12, paddingBottom: 30 },
  input: {
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: "top",
  },
  btn: { minHeight: 44, justifyContent: "center", alignItems: "center" },
  matchCard: {
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  saveChip: {
    borderWidth: 1,
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
});
