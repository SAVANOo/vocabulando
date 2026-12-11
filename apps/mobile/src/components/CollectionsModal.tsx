import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { MobileWordEntry } from "../data/mobileLexicon";
import type { WordCollection } from "../storage/localDb";
import type { VocabPalette } from "../theme/palettes";
import { typography } from "../theme/typography";
import { AppIcon } from "./AppIcon";

interface Props {
  visible: boolean;
  palette: VocabPalette;
  collections: WordCollection[];
  savedWords: MobileWordEntry[];
  currentWord?: MobileWordEntry;
  resolveWordsByIds: (ids: string[]) => MobileWordEntry[];
  onCreateCollection: (name: string) => void;
  onDeleteCollection: (id: string) => void;
  onToggleWordInCollection: (collectionId: string, wordId: string) => void;
  onStartQuiz: (collectionName: string, words: MobileWordEntry[]) => void;
  onClose: () => void;
}

export function CollectionsModal({
  visible,
  palette,
  collections,
  savedWords,
  currentWord,
  resolveWordsByIds,
  onCreateCollection,
  onDeleteCollection,
  onToggleWordInCollection,
  onStartQuiz,
  onClose,
}: Props) {
  const [newName, setNewName] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(collections[0]?.id ?? null);

  function handleCreate() {
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreateCollection(trimmed);
    setNewName("");
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.root, { backgroundColor: palette.bg }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
        <View style={[styles.header, { borderBottomColor: palette.border }]}>
          <Text style={[styles.title, { color: palette.text, fontFamily: typography.serif }]}>
            Coleções Personalizadas
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar coleções"
            style={styles.closeIconBtn}
            onPress={onClose}
          >
            <AppIcon name="close" size={18} color={palette.muted} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>Nova pasta temática</Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TextInput
                value={newName}
                onChangeText={setNewName}
                placeholder="Ex.: Redação ENEM, Entrevista..."
                placeholderTextColor={palette.muted}
                style={[
                  styles.input,
                  { flex: 1, backgroundColor: palette.surfaceAlt, borderColor: palette.border, color: palette.text },
                ]}
              />
              <Pressable
                style={[styles.primaryBtn, { backgroundColor: palette.accent }]}
                onPress={handleCreate}
              >
                <Text style={{ color: palette.accentInk, fontWeight: "700", fontSize: 13 }}>Criar</Text>
              </Pressable>
            </View>
          </View>

          {collections.length === 0 && (
            <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Text style={{ color: palette.text, fontSize: 15, fontWeight: "700" }}>
                Nenhuma pasta criada ainda
              </Text>
              <Text style={{ color: palette.muted, fontSize: 13 }}>
                Crie sua primeira pasta acima para agrupar verbetes e montar simulados focados.
              </Text>
            </View>
          )}

          {collections.map((col) => {
            const colWords = resolveWordsByIds(col.wordIds);
            const isExpanded = expandedId === col.id;
            const currentInCol = currentWord ? col.wordIds.includes(currentWord.id) : false;

            return (
              <View
                key={col.id}
                style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
              >
                <Pressable
                  style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
                  onPress={() => setExpandedId(isExpanded ? null : col.id)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: palette.text, fontSize: 16, fontWeight: "700" }}>{col.name}</Text>
                    <Text style={[{ color: palette.muted, fontSize: 12 }, typography.tabularNums]}>
                      {col.wordIds.length} palavra(s)
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <Text style={{ color: palette.accent, fontWeight: "700", fontSize: 12 }}>
                      {isExpanded ? "Recolher" : "Abrir"}
                    </Text>
                    <AppIcon
                      name={isExpanded ? "chevronUp" : "chevronDown"}
                      size={14}
                      color={palette.accent}
                    />
                  </View>
                </Pressable>

                {currentWord && (
                  <Pressable
                    style={[
                      styles.chipBtn,
                      {
                        backgroundColor: currentInCol ? palette.accentSoft : palette.surfaceAlt,
                        borderColor: currentInCol ? palette.accent : palette.border,
                      },
                    ]}
                    onPress={() => onToggleWordInCollection(col.id, currentWord.id)}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      {currentInCol && <AppIcon name="check" size={14} color={palette.accent} />}
                      <Text style={{ color: currentInCol ? palette.accent : palette.text, fontSize: 12, fontWeight: "600" }}>
                        {currentInCol
                          ? `"${currentWord.word}" nesta pasta (toque para remover)`
                          : `Adicionar palavra atual ("${currentWord.word}")`}
                      </Text>
                    </View>
                  </Pressable>
                )}

                {isExpanded && (
                  <View style={{ gap: 8, paddingTop: 4 }}>
                    {colWords.length > 0 ? (
                      colWords.map((w) => (
                        <View
                          key={w.id}
                          style={[styles.wordRow, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
                        >
                          <View style={{ flex: 1 }}>
                            <Text style={{ color: palette.text, fontWeight: "700" }}>{w.word}</Text>
                            <Text style={{ color: palette.muted, fontSize: 12 }} numberOfLines={2}>
                              {w.definition}
                            </Text>
                          </View>
                          <Pressable onPress={() => onToggleWordInCollection(col.id, w.id)}>
                            <Text style={{ color: palette.danger, fontSize: 12, fontWeight: "700" }}>Remover</Text>
                          </Pressable>
                        </View>
                      ))
                    ) : (
                      <Text style={{ color: palette.muted, fontSize: 12 }}>
                        Nenhuma palavra ainda. Adicione a palavra atual ou seus favoritos abaixo.
                      </Text>
                    )}

                    {savedWords.length > 0 && (
                      <View style={{ gap: 6 }}>
                        <Text style={{ color: palette.muted, fontSize: 12, fontWeight: "600" }}>
                          Adicionar dos favoritos:
                        </Text>
                        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                          {savedWords.slice(0, 10).map((sw) => {
                            const added = col.wordIds.includes(sw.id);
                            return (
                              <Pressable
                                key={sw.id}
                                style={[
                                  styles.miniChip,
                                  {
                                    backgroundColor: added ? palette.accentSoft : palette.surfaceAlt,
                                    borderColor: added ? palette.accent : palette.border,
                                  },
                                ]}
                                onPress={() => onToggleWordInCollection(col.id, sw.id)}
                              >
                                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                                  {added && <AppIcon name="check" size={12} color={palette.accent} />}
                                  <Text style={{ color: added ? palette.accent : palette.text, fontSize: 11, fontWeight: "600" }}>
                                    {sw.word}
                                  </Text>
                                </View>
                              </Pressable>
                            );
                          })}
                        </View>
                      </View>
                    )}

                    <View style={{ flexDirection: "row", gap: 8, paddingTop: 4 }}>
                      <Pressable
                        disabled={colWords.length === 0}
                        style={[
                          styles.primaryBtn,
                          {
                            flex: 1,
                            backgroundColor: colWords.length > 0 ? palette.accent : palette.surfaceAlt,
                          },
                        ]}
                        onPress={() => {
                          if (colWords.length > 0) {
                            onStartQuiz(col.name, colWords);
                          }
                        }}
                      >
                        <Text
                          style={{
                            color: colWords.length > 0 ? palette.accentInk : palette.muted,
                            fontWeight: "700",
                            fontSize: 13,
                            textAlign: "center",
                          }}
                        >
                          Simulado desta pasta ({colWords.length})
                        </Text>
                      </Pressable>
                      {!col.id.startsWith("col-") && (
                        <Pressable
                          style={[styles.closeBtn, { borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}
                          onPress={() => onDeleteCollection(col.id)}
                        >
                          <Text style={{ color: palette.danger, fontSize: 12, fontWeight: "700" }}>Excluir</Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  title: { fontSize: 20, fontWeight: "700" },
  closeIconBtn: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  closeBtn: { borderWidth: 1, borderRadius: 8, minHeight: 44, justifyContent: "center", paddingHorizontal: 12 },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  card: { borderWidth: 1, borderRadius: 24, padding: 16, gap: 10 },
  sectionTitle: { fontSize: 14, fontWeight: "700" },
  input: { borderWidth: 1, borderRadius: 8, minHeight: 44, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13 },
  primaryBtn: { borderRadius: 8, minHeight: 44, paddingHorizontal: 14, justifyContent: "center" },
  chipBtn: { borderWidth: 1, borderRadius: 8, minHeight: 44, paddingHorizontal: 10, justifyContent: "center" },
  wordRow: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  miniChip: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
});
