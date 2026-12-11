import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, Vibration, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import type { VocabPalette } from "../theme/palettes";
import { getThemeTint } from "../theme/themesConfig";
import { typography } from "../theme/typography";
import { AppIcon, type AppIconName } from "./AppIcon";

export type PathExerciseKind =
  | "track"
  | "listening"
  | "synonyms"
  | "upgrade"
  | "writing"
  | "freewrite"
  | "radar"
  | "paronyms"
  | "sprint"
  | "quiz";

export interface PathNodeAction {
  id: string;
  unitIndex: number;
  icon: AppIconName;
  title: string;
  subtitle: string;
  kind: PathExerciseKind;
  seedOffset: number;
  completed: boolean;
}

interface Props {
  palette: VocabPalette;
  completedNodeIds: string[];
  dueReviewsCount: number;
  onSelectNode: (node: PathNodeAction) => void;
}

const NODE_OFFSETS = [0, 44, 62, 22, -38, -58];

const CHAPTER_CONFIG = [
  { title: "Capítulo I • Fundamentos", themeId: "saude-bem-estar" },
  { title: "Capítulo II • Precisão e Nuance", themeId: "escola-estudo" },
  { title: "Capítulo III • Expressão Executiva", themeId: "cinema-arte" },
  { title: "Capítulo IV • Fluência e Repertório", themeId: "trabalho-negocios" },
  { title: "Capítulo V • Domínio Contínuo", themeId: "gastronomia-casa" },
];

function ChapterBannerArtwork({ accent, variant }: { accent: string; variant: number }) {
  return (
    <Svg width={120} height={64} viewBox="0 0 120 64" fill="none" style={styles.bannerArt}>
      {variant % 2 === 0 ? (
        <>
          <Path d="M10 60Q45 18 82 50T120 34V64H10Z" fill={accent} fillOpacity={0.12} />
          <Circle cx={92} cy={20} r={10} fill={accent} fillOpacity={0.14} />
          <Circle cx={64} cy={14} r={3} fill={accent} fillOpacity={0.28} />
        </>
      ) : (
        <>
          <Path d="M0 54C30 28 60 62 120 26V64H0Z" fill={accent} fillOpacity={0.12} />
          <Circle cx={78} cy={24} r={8} fill={accent} fillOpacity={0.16} />
        </>
      )}
    </Svg>
  );
}

export function LearningPath({
  palette,
  completedNodeIds,
  dueReviewsCount,
  onSelectNode,
}: Props) {
  const [extraUnits, setExtraUnits] = useState(0);
  const [selectedNode, setSelectedNode] = useState<PathNodeAction | null>(null);
  const completedSet = new Set(completedNodeIds);
  const isDark = palette.mode === "night";

  const baseCycle: Array<{
    icon: AppIconName;
    title: string;
    subtitle: string;
    kind: PathExerciseKind;
  }> = [
    { icon: "book", title: "Leitura e Descoberta", subtitle: "Explore novas palavras nos cards", kind: "track" },
    { icon: "headphones", title: "Escuta Ativa", subtitle: "Reconheça a palavra pela pronúncia", kind: "listening" },
    { icon: "shuffle", title: "Jogo de Sinônimos", subtitle: "Associe significados com precisão", kind: "synonyms" },
    { icon: "lightbulb", title: "Substitua o Genérico", subtitle: "Eleve o tom de frases do dia a dia", kind: "upgrade" },
    { icon: "pen", title: "Escrita em Contexto", subtitle: "Complete a frase escrevendo a palavra", kind: "writing" },
    { icon: "scale", title: "Radar de Confusão", subtitle: "Compare pares próximos lado a lado", kind: "radar" },
  ];

  const completedUnitsCount = Math.floor(completedNodeIds.length / baseCycle.length);
  const totalUnits = 2 + completedUnitsCount + extraUnits;

  const units: Array<{
    unitIndex: number;
    title: string;
    accent: string;
    nodes: PathNodeAction[];
  }> = [];

  for (let u = 0; u < totalUnits; u++) {
    const cfg = CHAPTER_CONFIG[u % CHAPTER_CONFIG.length]!;
    const unitLabel =
      u < CHAPTER_CONFIG.length ? cfg.title : `Capítulo ${u + 1} • Prática Contínua`;
    const chapterAccent = getThemeTint(cfg.themeId, isDark);
    const unitNodes: PathNodeAction[] = baseCycle.map((step, idx) => {
      const nodeId = `u${u}-n${idx}`;
      const isQuizSlot = u > 0 && idx === 5 && dueReviewsCount > 0;
      return {
        ...step,
        id: nodeId,
        unitIndex: u,
        kind: isQuizSlot ? "quiz" : step.kind,
        title: isQuizSlot ? `Revisão (${dueReviewsCount})` : step.title,
        seedOffset: u * 7 + idx * 3,
        completed: completedSet.has(nodeId),
      };
    });
    units.push({
      unitIndex: u,
      title: unitLabel,
      accent: chapterAccent,
      nodes: unitNodes,
    });
  }

  const firstPendingId = units
    .flatMap((u) => u.nodes)
    .find((n) => !n.completed)?.id;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={120}
        onScroll={(e) => {
          const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
          if (contentOffset.y + layoutMeasurement.height >= contentSize.height - 140) {
            setExtraUnits((u) => (u < 10 ? u + 1 : u));
          }
        }}
      >
        <Text style={[styles.sectionHeading, { color: palette.text, fontFamily: typography.serif }]}>
          Cadernos de estudo
        </Text>
        <Text style={[styles.lead, { color: palette.muted }]}>
          Avance lição por lição para consolidar seu repertório lexical.
        </Text>

        {units.map((unit) => {
          const rowHeight = 96;
          const svgWidth = 260;
          const centerX = svgWidth / 2;
          const svgHeight = unit.nodes.length * rowHeight;
          const doneCount = unit.nodes.filter((n) => n.completed).length;

          return (
            <View key={unit.unitIndex} style={{ gap: 12, marginTop: 6 }}>
              <View
                style={[
                  styles.unitBanner,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                    borderLeftColor: unit.accent,
                    borderLeftWidth: 4,
                    borderRadius: palette.cardRadius,
                  },
                ]}
              >
                <ChapterBannerArtwork accent={unit.accent} variant={unit.unitIndex} />
                <Text style={[styles.unitTitle, { color: palette.text, fontFamily: typography.serif }]}>
                  {unit.title}
                </Text>
                <Text
                  style={[
                    { color: unit.accent, fontSize: 12, fontWeight: "700" },
                    typography.tabularNums,
                  ]}
                >
                  {doneCount}/{unit.nodes.length} lições concluídas
                </Text>
              </View>

              <View style={{ alignSelf: "center", width: svgWidth, height: svgHeight, position: "relative" }}>
                <Svg width={svgWidth} height={svgHeight} style={StyleSheet.absoluteFill}>
                  {unit.nodes.map((_, i) => {
                    if (i === unit.nodes.length - 1) return null;
                    const x1 = centerX + (NODE_OFFSETS[i % NODE_OFFSETS.length] ?? 0);
                    const y1 = i * rowHeight + 34;
                    const x2 = centerX + (NODE_OFFSETS[(i + 1) % NODE_OFFSETS.length] ?? 0);
                    const y2 = (i + 1) * rowHeight + 34;
                    const midY = (y1 + y2) / 2;
                    return (
                      <Path
                        key={`edge-${i}`}
                        d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                        stroke={unit.nodes[i]!.completed ? unit.accent : palette.border}
                        strokeWidth={3.5}
                        strokeDasharray={unit.nodes[i]!.completed ? undefined : "6,6"}
                        fill="none"
                        strokeLinecap="round"
                      />
                    );
                  })}
                </Svg>

                {unit.nodes.map((node, index) => {
                  const x = centerX + (NODE_OFFSETS[index % NODE_OFFSETS.length] ?? 0) - 32;
                  const y = index * rowHeight + 2;
                  const isSelected = selectedNode?.id === node.id;
                  const isFirstPending = node.id === firstPendingId;
                  const isUnlocked = node.completed || isFirstPending;

                  return (
                    <View
                      key={node.id}
                      style={{ position: "absolute", left: x, top: y, opacity: isUnlocked ? 1 : 0.48 }}
                    >
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={node.title}
                        accessibilityHint={node.subtitle}
                        style={[
                          styles.circleBtn,
                          {
                            backgroundColor: node.completed
                              ? unit.accent
                              : isFirstPending
                                ? palette.surfaceAlt
                                : palette.surface,
                            borderColor: isSelected
                              ? palette.gold
                              : isFirstPending || node.completed
                                ? unit.accent
                                : palette.border,
                          },
                        ]}
                        onPress={() => {
                          Vibration.vibrate(8);
                          setSelectedNode((prev) => (prev?.id === node.id ? null : node));
                        }}
                      >
                        <AppIcon
                          name={node.completed ? "check" : node.icon}
                          size={24}
                          color={
                            node.completed
                              ? palette.accentInk
                              : isUnlocked
                                ? unit.accent
                                : palette.muted
                          }
                        />
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {selectedNode && (() => {
        const selectedUnlocked = selectedNode.completed || selectedNode.id === firstPendingId;
        return (
          <View
            style={[
              styles.popoverCard,
              {
                backgroundColor: palette.surface,
                borderColor: selectedUnlocked ? palette.accent : palette.border,
                borderRadius: palette.cardRadius,
              },
            ]}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={[styles.miniCircle, { backgroundColor: palette.accentSoft }]}>
                <AppIcon
                  name={selectedNode.icon}
                  size={20}
                  color={selectedUnlocked ? palette.accent : palette.muted}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: palette.text, fontSize: 15, fontWeight: "700" }}>
                  {selectedNode.title}
                </Text>
                <Text style={{ color: palette.muted, fontSize: 12 }}>
                  {selectedUnlocked
                    ? `${selectedNode.subtitle} · 4 etapas`
                    : "Conclua a lição anterior para desbloquear"}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fechar detalhes da atividade"
                style={styles.closeBtn}
                onPress={() => setSelectedNode(null)}
              >
                <AppIcon name="close" size={18} color={palette.muted} />
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              disabled={!selectedUnlocked}
              style={[
                styles.startBtn,
                {
                  backgroundColor: selectedUnlocked ? palette.accent : palette.surfaceAlt,
                  borderRadius: palette.innerRadius,
                  opacity: selectedUnlocked ? 1 : 0.7,
                },
              ]}
              onPress={() => {
                if (!selectedUnlocked) return;
                const target = selectedNode;
                setSelectedNode(null);
                onSelectNode(target);
              }}
            >
              <Text
                style={{
                  color: selectedUnlocked ? palette.accentInk : palette.muted,
                  fontWeight: "700",
                  fontSize: 14,
                }}
              >
                {selectedUnlocked
                  ? selectedNode.completed
                    ? "Praticar novamente"
                    : "Começar lição"
                  : "Lição bloqueada"}
              </Text>
            </Pressable>
          </View>
        );
      })()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, gap: 8, paddingBottom: 110 },
  sectionHeading: { fontSize: 22, fontWeight: "700" },
  lead: { fontSize: 13, marginBottom: 6 },
  unitBanner: {
    width: "100%",
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    overflow: "hidden",
    gap: 4,
  },
  bannerArt: { position: "absolute", right: 0, bottom: 0 },
  unitTitle: { fontSize: 16, fontWeight: "700" },
  circleBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  popoverCard: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 6,
  },
  miniCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  startBtn: {
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },
});
