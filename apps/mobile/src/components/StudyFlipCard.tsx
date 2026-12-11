import React, { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  PanResponder,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  Vibration,
  View,
} from "react-native";
import Svg, { Circle as SvgCircle, Path as SvgPath, Polygon as SvgPolygon } from "react-native-svg";
import { getActiveSeason, type SeasonId } from "@vocabulando/domain";
import type { MobileWordEntry } from "../data/mobileLexicon";
import type { VocabPalette } from "../theme/palettes";
import { getThemeTint, getThemeVisual } from "../theme/themesConfig";
import { typography } from "../theme/typography";
import { playUiSound } from "../utils/soundEffects";
import { speakPtBr } from "../utils/speechPtBr";
import { AppIcon } from "./AppIcon";
import { EtymologyNetwork } from "./EtymologyNetwork";

interface Props {
  word: MobileWordEntry;
  palette: VocabPalette;
  soundEnabled: boolean;
  isSaved: boolean;
  season?: SeasonId | null;
  onToggleSave: () => void;
  onStudied: (dwellTimeMs: number) => void;
  onFlipTracked?: () => void;
  onAudioTracked?: () => void;
}

export function StudyFlipCard({
  word,
  palette,
  soundEnabled,
  isSaved,
  season,
  onToggleSave,
  onStudied,
  onFlipTracked,
  onAudioTracked,
}: Props) {
  const [flipped, setFlipped] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState<0.85 | 1.0>(1.0);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);
  const [flipAnim] = useState(() => new Animated.Value(0));
  const [dragTilt] = useState(() => new Animated.Value(0));
  const [enterX] = useState(() => new Animated.Value(28));
  const [enterOpacity] = useState(() => new Animated.Value(0));
  const [mountedAt] = useState(() => Date.now());

  useEffect(() => {
    Animated.parallel([
      Animated.timing(enterOpacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(enterX, {
        toValue: 0,
        friction: 8,
        tension: 70,
        useNativeDriver: true,
      }),
    ]).start();
  }, [enterOpacity, enterX]);

  function toggleFlip() {
    setFlipped((prev) => {
      const next = !prev;
      Vibration.vibrate(8);
      playUiSound("flip", soundEnabled);
      onFlipTracked?.();
      Animated.spring(flipAnim, {
        toValue: next ? 1 : 0,
        friction: 8,
        tension: 60,
        useNativeDriver: true,
      }).start();
      return next;
    });
  }

  const [swipeResponder] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 20 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.6,
      onPanResponderTerminationRequest: () => true,
      onPanResponderMove: (_, gesture) => {
        const clamped = Math.max(-120, Math.min(120, gesture.dx));
        dragTilt.setValue(clamped);
      },
      onPanResponderRelease: (_, gesture) => {
        Animated.spring(dragTilt, { toValue: 0, friction: 7, useNativeDriver: true }).start();
        if (Math.abs(gesture.dx) > 36) {
          toggleFlip();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(dragTilt, { toValue: 0, friction: 7, useNativeDriver: true }).start();
      },
    }),
  );

  async function speakText(text: string) {
    Vibration.vibrate(6);
    onAudioTracked?.();
    setTtsNotice(null);
    await speakPtBr(text, {
      rate: speechRate,
      onStart: () => setSpeaking(true),
      onDone: () => setSpeaking(false),
      onError: () => {
        setSpeaking(false);
        playUiSound("save", soundEnabled);
        setTtsNotice("Voz PT-BR indisponível neste dispositivo — confira pelo IPA.");
      },
    });
  }

  const isDark = palette.mode === "night";
  const themeVis = getThemeVisual(word.theme);
  const themeTint = getThemeTint(word.theme, isDark);
  const activeSeason = season !== undefined ? season : getActiveSeason();
  const dragDeg = dragTilt.interpolate({ inputRange: [-120, 0, 120], outputRange: ["-18deg", "0deg", "18deg"] });
  const frontRotate = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
  const backRotate = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ["180deg", "360deg"] });
  const frontOpacity = flipAnim.interpolate({ inputRange: [0, 0.5, 0.51, 1], outputRange: [1, 1, 0, 0] });
  const backOpacity = flipAnim.interpolate({ inputRange: [0, 0.49, 0.5, 1], outputRange: [0, 0, 1, 1] });

  return (
    <Animated.View
      style={[
        styles.wrapper,
        { opacity: enterOpacity, transform: [{ translateX: enterX }] },
      ]}
    >
      <Animated.View
        style={[
          styles.cardStage,
          { transform: [{ perspective: 1000 }, { rotateY: dragDeg }] },
        ]}
        {...swipeResponder.panHandlers}
      >
        {/* FRENTE LIMPA */}
        <Animated.View
          pointerEvents={flipped ? "none" : "auto"}
          style={[
            styles.face,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
              borderRadius: palette.cardRadius,
              borderTopColor: themeTint,
              borderTopWidth: 3,
              opacity: frontOpacity,
              transform: [{ perspective: 1000 }, { rotateY: frontRotate }],
            },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Palavra ${word.word}. ${word.definition}`}
            accessibilityHint="Toque duas vezes para virar o card e ver exemplo, origem e sinônimos"
            style={styles.faceInner}
            onPress={toggleFlip}
          >
            <View style={styles.topRow}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <AppIcon name={themeVis.icon} size={14} color={themeTint} />
                <Text style={[styles.badge, { color: themeTint }]}>
                  {word.themeLabel ?? word.categoryLabel}
                </Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Compartilhar palavra"
                  hitSlop={10}
                  onPress={(e) => {
                    e.stopPropagation();
                    void Share.share({
                      message: `${word.word} (${word.ipa}): ${word.definition}\nExemplo: "${word.example}" — via Vocabulando`,
                    });
                  }}
                >
                  <AppIcon name="share" size={20} color={palette.muted} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isSaved ? "Remover dos favoritos" : "Favoritar palavra"}
                  hitSlop={12}
                  onPress={(e) => {
                    e.stopPropagation();
                    onToggleSave();
                  }}
                >
                  <AppIcon
                    name="bookmark"
                    size={22}
                    color={isSaved ? palette.gold : palette.muted}
                    filled={isSaved}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.centerContent}>
              <Text style={[styles.wordTitle, { color: palette.text, fontFamily: typography.serif }]}>
                {word.word}
              </Text>
              <Text style={[styles.ipa, { color: palette.accent, fontFamily: typography.mono }]}>
                {word.ipa} · {word.pos}
              </Text>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ouvir pronúncia"
                style={[
                  styles.audioChip,
                  { backgroundColor: palette.surfaceAlt, borderColor: palette.border },
                ]}
                onPress={(e) => {
                  e.stopPropagation();
                  void speakText(word.word);
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <AppIcon name="volume" size={16} color={palette.accent} />
                  <Text style={[styles.audioText, { color: palette.text }]}>
                    {speaking ? "Falando..." : "Ouvir pronúncia"}
                  </Text>
                </View>
              </Pressable>
              {ttsNotice && (
                <Text style={{ color: palette.muted, fontSize: 11, textAlign: "center" }}>
                  {ttsNotice}
                </Text>
              )}

              <Text style={[styles.definition, { color: palette.text }]}>{word.definition}</Text>
            </View>

            <Text style={[styles.footerNote, { color: palette.muted }]}>
              Toque ou deslize para ver o verso
            </Text>

            {activeSeason && (
              <View
                pointerEvents="none"
                importantForAccessibility="no-hide-descendants"
                style={styles.seasonalCorner}
              >
                <Svg width={36} height={36} viewBox="0 0 36 36" fill="none">
                  {activeSeason === "christmas" && (
                    <>
                      <SvgPath
                        d="M18 28 C14 23, 10 21, 7 22 C10 26, 14 28, 18 28 Z"
                        fill={palette.gold}
                        fillOpacity={0.28}
                        stroke={palette.gold}
                        strokeWidth={1.1}
                      />
                      <SvgPath
                        d="M18 28 C22 23, 26 21, 29 22 C26 26, 22 28, 18 28 Z"
                        fill={palette.gold}
                        fillOpacity={0.28}
                        stroke={palette.gold}
                        strokeWidth={1.1}
                      />
                      <SvgPath
                        d="M18 7 L19.8 13.2 L26 15 L19.8 16.8 L18 23 L16.2 16.8 L10 15 L16.2 13.2 Z"
                        stroke={palette.gold}
                        strokeWidth={1.3}
                        strokeLinejoin="round"
                        fill={palette.gold}
                        fillOpacity={0.18}
                      />
                      <SvgCircle cx={18} cy={15} r={1.6} fill={palette.gold} />
                    </>
                  )}
                  {activeSeason === "new-year" && (
                    <>
                      <SvgPath
                        d="M20 8 L22 14 L28 16 L22 18 L20 24 L18 18 L12 16 L18 14 Z"
                        stroke={palette.gold}
                        strokeWidth={1.3}
                        fill={palette.gold}
                        fillOpacity={0.2}
                      />
                      <SvgPath d="M8 26 L15 20" stroke={palette.gold} strokeWidth={1.2} strokeLinecap="round" />
                    </>
                  )}
                  {activeSeason === "carnival" && (
                    <>
                      <SvgPath d="M8 14 C13 10, 18 18, 24 14" stroke={palette.gold} strokeWidth={1.4} strokeLinecap="round" />
                      <SvgPath d="M10 21 C15 17, 20 25, 26 21" stroke={palette.accent} strokeWidth={1.4} strokeLinecap="round" />
                      <SvgPath d="M13 27 C18 24, 23 30, 28 27" stroke={palette.danger} strokeWidth={1.3} strokeLinecap="round" />
                    </>
                  )}
                  {activeSeason === "easter" && (
                    <>
                      <SvgPath d="M14 26 C12 16, 14 10, 16 10 C18 10, 19 17, 18 26" stroke={palette.gold} strokeWidth={1.3} strokeLinecap="round" />
                      <SvgPath d="M20 26 C19 17, 21 10, 23 10 C25 10, 26 16, 24 26" stroke={palette.gold} strokeWidth={1.3} strokeLinecap="round" />
                    </>
                  )}
                  {activeSeason === "junina" && (
                    <>
                      <SvgPath d="M6 12 Q18 17 30 12" stroke={palette.muted} strokeWidth={1.1} />
                      <SvgPolygon points="9,14 15,15 12,21" fill={palette.danger} fillOpacity={0.75} />
                      <SvgPolygon points="16,15 22,15 19,22" fill={palette.gold} fillOpacity={0.8} />
                      <SvgPolygon points="23,14 29,13 26,20" fill={palette.accent} fillOpacity={0.75} />
                    </>
                  )}
                  {activeSeason === "halloween" && (
                    <SvgPath
                      d="M21 9 A8 8 0 1 0 28 22 A6.2 6.2 0 1 1 21 9 Z"
                      fill="#F59E0B"
                      fillOpacity={0.85}
                    />
                  )}
                </Svg>
              </View>
            )}
          </Pressable>
        </Animated.View>

        {/* VERSO DO CARD */}
        <Animated.View
          pointerEvents={flipped ? "auto" : "none"}
          style={[
            styles.face,
            {
              backgroundColor: palette.surface,
              borderColor: palette.accent,
              opacity: backOpacity,
              transform: [{ perspective: 1000 }, { rotateY: backRotate }],
            },
          ]}
        >
          <View style={styles.faceInner}>
            <Pressable style={styles.topRow} onPress={toggleFlip}>
              <Text style={[styles.badge, { color: palette.accent }]}>Contexto e origem</Text>
              <Text style={[styles.hintText, { color: palette.muted }]}>Voltar</Text>
            </Pressable>

            <ScrollView
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
              style={{ flex: 1, marginTop: 8 }}
              contentContainerStyle={{ paddingBottom: 16 }}
            >
              <View style={{ gap: 12 }}>
                <View
                  style={[
                    styles.quoteBox,
                    { backgroundColor: palette.surfaceAlt, borderLeftColor: palette.accent },
                  ]}
                >
                  <Text style={[styles.quoteText, { color: palette.text }]}>"{word.example}"</Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 }}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={(e) => {
                        e.stopPropagation();
                        void speakText(word.example);
                      }}
                      style={[styles.audioChip, { backgroundColor: palette.surface, borderColor: palette.border, paddingVertical: 5, paddingHorizontal: 10 }]}
                    >
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                        <AppIcon name="volume" size={13} color={palette.accent} />
                        <Text style={{ color: palette.text, fontSize: 11, fontWeight: "700" }}>
                          Ouvir frase
                        </Text>
                      </View>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={(e) => {
                        e.stopPropagation();
                        setSpeechRate((r) => (r === 1.0 ? 0.85 : 1.0));
                      }}
                      style={[styles.audioChip, { backgroundColor: palette.surface, borderColor: palette.border, paddingVertical: 5, paddingHorizontal: 10 }]}
                    >
                      <Text style={[{ color: palette.muted, fontSize: 11, fontWeight: "700" }, typography.tabularNums]}>
                        {speechRate}x
                      </Text>
                    </Pressable>
                  </View>
                </View>

                {word.paronym && (
                  <View
                    style={[
                      styles.infoBlock,
                      { backgroundColor: palette.accentSoft, borderColor: palette.accent },
                    ]}
                  >
                    <Text style={[styles.infoLabel, { color: palette.accent }]}>
                      Não confunda com "{word.paronym.other}"
                    </Text>
                    <Text style={[styles.infoText, { color: palette.text }]}>{word.paronym.diff}</Text>
                  </View>
                )}

                <View style={styles.infoSection}>
                  <Text style={[styles.infoLabel, { color: palette.accent }]}>Origem</Text>
                  <Text style={[styles.infoText, { color: palette.muted }]}>{word.etymology}</Text>
                </View>

                <EtymologyNetwork word={word.word} roots={word.roots} palette={palette} />

                <View style={styles.infoSection}>
                  <Text style={[styles.infoLabel, { color: palette.accent }]}>Sinônimos</Text>
                  {word.synonyms.map((s) => (
                    <Text key={s.word} style={[styles.infoText, { color: palette.muted }]}>
                      <Text style={{ color: palette.text, fontWeight: "700" }}>{s.word}</Text> [
                      {s.register}] — {s.note}
                    </Text>
                  ))}
                </View>
              </View>
            </ScrollView>
          </View>
        </Animated.View>
      </Animated.View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Marcar palavra como aprendida e ganhar 5 XP"
        style={[styles.btnPri, { backgroundColor: palette.accent }]}
        onPress={() => onStudied(Math.max(200, Date.now() - mountedAt))}
      >
        <Text style={[styles.btnPriText, { color: palette.accentInk }]}>Aprendi (+5 XP)</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 12 },
  cardStage: { minHeight: 380, height: 400, position: "relative" },
  face: {
    position: "absolute",
    inset: 0,
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    backfaceVisibility: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  faceInner: { flex: 1, justifyContent: "space-between" },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  badge: { fontSize: 12, fontWeight: "700", letterSpacing: 0.2 },
  hintText: { fontSize: 12 },
  centerContent: { alignItems: "center", gap: 10, paddingHorizontal: 6 },
  wordTitle: { fontSize: 34, fontWeight: "700", textAlign: "center" },
  ipa: { fontSize: 13, fontWeight: "500" },
  audioChip: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 7, marginTop: 2 },
  audioText: { fontSize: 12, fontWeight: "600" },
  definition: { fontSize: 16, lineHeight: 24, textAlign: "center", marginTop: 6 },
  footerNote: { fontSize: 11, textAlign: "center" },
  seasonalCorner: { position: "absolute", right: 4, bottom: 2, opacity: 0.78 },
  backScroll: { gap: 12, paddingTop: 12 },
  quoteBox: { borderLeftWidth: 3, borderRadius: 8, padding: 12 },
  quoteText: { fontSize: 14, fontStyle: "italic", lineHeight: 20 },
  infoBlock: { borderWidth: 1, borderRadius: 8, padding: 10, gap: 3 },
  infoSection: { gap: 4 },
  infoLabel: { fontSize: 12, fontWeight: "700", letterSpacing: 0.2 },
  infoText: { fontSize: 13, lineHeight: 19 },
  btnPri: { borderRadius: 8, minHeight: 46, justifyContent: "center", alignItems: "center" },
  btnPriText: { fontSize: 14, fontWeight: "700" },
});
