import React, { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  buildQuizBlank,
  decodeDuelChallenge,
  encodeDuelChallenge,
  type DuelChallengePayload,
} from "@vocabulando/domain";
import type { MobileWordEntry } from "../data/mobileLexicon";
import type { VocabPalette } from "../theme/palettes";
import { typography } from "../theme/typography";
import { AppIcon } from "./AppIcon";

interface Props {
  visible: boolean;
  palette: VocabPalette;
  userName: string;
  poolWords: MobileWordEntry[];
  initialCode?: string | null;
  resolveWordsByIds: (ids: string[]) => MobileWordEntry[];
  onFinishDuel: (correctCount: number, totalCount: number) => void;
  onClose: () => void;
}

export function DuelChallengeModal({
  visible,
  palette,
  userName,
  poolWords,
  initialCode,
  resolveWordsByIds,
  onFinishDuel,
  onClose,
}: Props) {
  const [mode, setMode] = useState<"menu" | "play" | "result">(initialCode ? "menu" : "menu");
  const [codeInput, setCodeInput] = useState(initialCode ?? "");
  const [activeChallenge, setActiveChallenge] = useState<DuelChallengePayload | null>(
    () => (initialCode ? decodeDuelChallenge(initialCode) : null),
  );
  const [isCreatorRun, setIsCreatorRun] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const duelWords = useMemo(() => {
    if (!activeChallenge) return [];
    const resolved = resolveWordsByIds(activeChallenge.wordIds);
    return resolved.length > 0 ? resolved : poolWords.slice(0, 5);
  }, [activeChallenge, resolveWordsByIds, poolWords]);

  const currentWord = duelWords[stepIdx];

  const options = useMemo(() => {
    if (!currentWord) return [];
    const distractors = poolWords
      .filter((w) => w.id !== currentWord.id)
      .slice(0, 3)
      .map((w) => w.word);
    return [currentWord.word, ...distractors].sort((a, b) => a.localeCompare(b));
  }, [currentWord, poolWords]);

  function startOwnDuel() {
    setErrorMsg(null);
    const chosen = poolWords.slice(0, 5);
    const payload: DuelChallengePayload = {
      v: 1,
      challengerName: userName.trim() || "Estudante",
      wordIds: chosen.map((w) => w.id),
      createdAt: new Date().toISOString(),
    };
    setActiveChallenge(payload);
    setIsCreatorRun(true);
    setStepIdx(0);
    setScore(0);
    setSelectedChoice(null);
    setGeneratedCode(null);
    setMode("play");
  }

  function importAndStartDuel() {
    const decoded = decodeDuelChallenge(codeInput);
    if (!decoded) {
      setErrorMsg("Código inválido. Cole um código VOC-... ou link vocabulando://duel?c=...");
      return;
    }
    setErrorMsg(null);
    setActiveChallenge(decoded);
    setIsCreatorRun(false);
    setStepIdx(0);
    setScore(0);
    setSelectedChoice(null);
    setGeneratedCode(null);
    setMode("play");
  }

  function handleAnswer(choice: string) {
    if (!currentWord || selectedChoice !== null) return;
    setSelectedChoice(choice);
    const isCorrect = choice === currentWord.word;
    const nextScore = isCorrect ? score + 1 : score;
    setScore(nextScore);

    setTimeout(() => {
      if (stepIdx + 1 < duelWords.length) {
        setStepIdx((i) => i + 1);
        setSelectedChoice(null);
      } else {
        if (isCreatorRun && activeChallenge) {
          const code = encodeDuelChallenge({
            challengerName: activeChallenge.challengerName,
            wordIds: activeChallenge.wordIds,
            challengerScore: nextScore,
          });
          setGeneratedCode(code);
        }
        onFinishDuel(nextScore, duelWords.length);
        setMode("result");
      }
    }, 550);
  }

  async function shareChallenge() {
    if (!generatedCode) return;
    const link = `vocabulando://duel?c=${generatedCode}`;
    await Share.share({
      message: `Desafio de Vocabulário no Vocabulando! Fiz ${score}/${duelWords.length}. Consegue empatar ou superar?\n\nLink: ${link}\nCódigo: ${generatedCode}`,
    });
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
            Duelo de 5 Palavras
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar desafio"
            style={styles.closeIconBtn}
            onPress={onClose}
          >
            <AppIcon name="close" size={18} color={palette.muted} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {mode === "menu" && (
            <>
              <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <Text style={{ color: palette.text, fontSize: 16, fontWeight: "700" }}>
                  Desafiar um amigo (sem ranking tóxico)
                </Text>
                <Text style={{ color: palette.muted, fontSize: 13 }}>
                  Jogue um lote de 5 palavras das suas trilhas e envie o código/link para um amigo fazer exatamente as mesmas 5 palavras.
                </Text>
                <Pressable
                  style={[styles.primaryBtn, { backgroundColor: palette.accent }]}
                  onPress={startOwnDuel}
                >
                  <Text style={{ color: palette.accentInk, fontWeight: "700", textAlign: "center" }}>
                    Criar e jogar desafio agora
                  </Text>
                </Pressable>
              </View>

              <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <Text style={{ color: palette.text, fontSize: 16, fontWeight: "700" }}>
                  Recebeu um desafio?
                </Text>
                <TextInput
                  value={codeInput}
                  onChangeText={setCodeInput}
                  placeholder="Cole o código VOC-... ou link aqui"
                  placeholderTextColor={palette.muted}
                  style={[
                    styles.input,
                    { backgroundColor: palette.surfaceAlt, borderColor: palette.border, color: palette.text },
                  ]}
                />
                {errorMsg && <Text style={{ color: palette.danger, fontSize: 12 }}>{errorMsg}</Text>}
                <Pressable
                  style={[styles.closeBtn, { backgroundColor: palette.surfaceAlt, borderColor: palette.border, paddingVertical: 12 }]}
                  onPress={importAndStartDuel}
                >
                  <Text style={{ color: palette.text, fontWeight: "700", textAlign: "center" }}>
                    Aceitar desafio
                  </Text>
                </Pressable>
              </View>
            </>
          )}

          {mode === "play" && currentWord && (
            <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Text style={[{ color: palette.accent, fontSize: 12, fontWeight: "700" }, typography.tabularNums]}>
                Pergunta {stepIdx + 1} de {duelWords.length}
              </Text>
              <Text style={{ color: palette.text, fontSize: 16, lineHeight: 23 }}>
                {buildQuizBlank(currentWord.example, currentWord.word, currentWord.definition).prompt}
              </Text>
              <View style={{ gap: 8 }}>
                {options.map((opt) => {
                  const chosen = selectedChoice === opt;
                  const right = selectedChoice !== null && opt === currentWord.word;
                  const wrong = chosen && opt !== currentWord.word;
                  return (
                    <Pressable
                      key={opt}
                      style={[
                        styles.optionBtn,
                        {
                          backgroundColor: right
                            ? palette.success + "22"
                            : wrong
                              ? palette.danger + "22"
                              : palette.surfaceAlt,
                          borderColor: right ? palette.success : wrong ? palette.danger : palette.border,
                        },
                      ]}
                      onPress={() => handleAnswer(opt)}
                    >
                      <Text style={{ color: palette.text, fontWeight: "600" }}>{opt}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {mode === "result" && (
            <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Text style={{ color: palette.accent, fontSize: 13, fontWeight: "700" }}>Resultado do duelo</Text>
              <Text style={[{ color: palette.text, fontSize: 22, fontWeight: "700", fontFamily: typography.serif }, typography.tabularNums]}>
                Você acertou {score} de {duelWords.length}!
              </Text>
              {!isCreatorRun && activeChallenge?.challengerScore !== undefined && (
                <Text style={{ color: palette.muted, fontSize: 14 }}>
                  {activeChallenge.challengerName} fez {activeChallenge.challengerScore}/{duelWords.length}.{" "}
                  {score > activeChallenge.challengerScore
                    ? "Você superou o desafio!"
                    : score === activeChallenge.challengerScore
                      ? "Empate técnico!"
                      : "Belo treino — tente outro lote!"}
                </Text>
              )}
              {generatedCode && (
                <>
                  <Text style={{ color: palette.muted, fontSize: 12 }}>
                    Código gerado: {generatedCode}
                  </Text>
                  <Pressable
                    style={[styles.primaryBtn, { backgroundColor: palette.accent }]}
                    onPress={() => void shareChallenge()}
                  >
                    <Text style={{ color: palette.accentInk, fontWeight: "700", textAlign: "center" }}>
                      Enviar desafio para um amigo
                    </Text>
                  </Pressable>
                </>
              )}
              <Pressable
                style={[styles.closeBtn, { backgroundColor: palette.surfaceAlt, borderColor: palette.border, paddingVertical: 11 }]}
                onPress={() => setMode("menu")}
              >
                <Text style={{ color: palette.text, fontWeight: "700", textAlign: "center" }}>
                  Voltar ao menu de duelos
                </Text>
              </Pressable>
            </View>
          )}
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
  content: { padding: 16, gap: 14 },
  card: { borderWidth: 1, borderRadius: 24, padding: 16, gap: 12 },
  input: { borderWidth: 1, borderRadius: 8, minHeight: 44, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  primaryBtn: { borderRadius: 8, minHeight: 44, justifyContent: "center", paddingHorizontal: 14 },
  optionBtn: { borderWidth: 1, borderRadius: 8, minHeight: 44, justifyContent: "center", padding: 12 },
});
