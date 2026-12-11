import React from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { VocabPalette } from "../theme/palettes";
import { getThemeTint, getThemeVisual } from "../theme/themesConfig";
import { typography } from "../theme/typography";
import { AppIcon } from "./AppIcon";

interface Props {
  visible: boolean;
  palette: VocabPalette;
  studiedCount: number;
  savedCount: number;
  quizCorrectCount: number;
  onClose: () => void;
}

const FEATURED_SEAL = { id: "geral", title: "Selo Geral do Acervo", req: 1 };

const SHELF_THEMES = [
  { id: "cinema-arte", title: "Cinema & Arte", req: 2 },
  { id: "escola-estudo", title: "Escola & Ciência", req: 4 },
  { id: "ferias-praia", title: "Férias & Praia", req: 6 },
  { id: "trabalho-negocios", title: "Executiva", req: 8 },
  { id: "tecnologia-digital", title: "Tecnologia", req: 10 },
  { id: "saude-bem-estar", title: "Saúde & Mente", req: 12 },
];

export function ExLibrisShelfModal({
  visible,
  palette,
  studiedCount,
  savedCount,
  quizCorrectCount,
  onClose,
}: Props) {
  const masteryScore = studiedCount + quizCorrectCount;
  const isDark = palette.mode === "night";
  const featuredVis = getThemeVisual(FEATURED_SEAL.id);
  const featuredTint = getThemeTint(FEATURED_SEAL.id, isDark);
  const featuredUnlocked = masteryScore >= FEATURED_SEAL.req;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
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
              Biblioteca e Selos Ex-Libris
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar biblioteca"
              onPress={onClose}
              style={styles.closeBtn}
            >
              <AppIcon name="close" size={18} color={palette.muted} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={[{ color: palette.muted, fontSize: 13, lineHeight: 19 }, typography.tabularNums]}>
              Cada marco de estudo desbloqueia um selo tipográfico na sua estante pessoal ({studiedCount} estudadas · {savedCount} favoritas).
            </Text>

            {/* Selo principal em destaque no topo */}
            <View
              style={[
                styles.featuredCard,
                {
                  backgroundColor: featuredUnlocked ? palette.surface : palette.surfaceAlt,
                  borderColor: featuredUnlocked ? featuredTint : palette.border,
                  borderRadius: palette.cardRadius,
                },
              ]}
            >
              <View
                style={[
                  styles.stampSeal,
                  {
                    borderColor: featuredUnlocked ? featuredTint : palette.muted,
                    backgroundColor: featuredUnlocked ? palette.accentSoft : "transparent",
                  },
                ]}
              >
                <AppIcon name={featuredVis.icon} size={22} color={featuredUnlocked ? featuredTint : palette.muted} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: palette.text, fontSize: 15, fontWeight: "700", fontFamily: typography.serif }}>
                  {FEATURED_SEAL.title}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  {featuredUnlocked && <AppIcon name="check" size={13} color={featuredTint} />}
                  <Text
                    style={[
                      { color: featuredUnlocked ? featuredTint : palette.muted, fontSize: 12, fontWeight: "600" },
                      typography.tabularNums,
                    ]}
                  >
                    {featuredUnlocked ? "Selo conquistado" : `Meta: ${FEATURED_SEAL.req} marco`}
                  </Text>
                </View>
              </View>
            </View>

            {/* Grade 2x3 limpa */}
            <View style={styles.grid}>
              {SHELF_THEMES.map((item) => {
                const vis = getThemeVisual(item.id);
                const tint = getThemeTint(item.id, isDark);
                const unlocked = masteryScore >= item.req;
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.stampCard,
                      {
                        backgroundColor: unlocked ? palette.surface : palette.surfaceAlt,
                        borderColor: unlocked ? tint : palette.border,
                        borderRadius: palette.innerRadius,
                        opacity: unlocked ? 1 : 0.72,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.stampSeal,
                        {
                          borderColor: unlocked ? tint : palette.muted,
                          backgroundColor: unlocked ? palette.accentSoft : "transparent",
                        },
                      ]}
                    >
                      <AppIcon name={vis.icon} size={22} color={unlocked ? tint : palette.muted} />
                    </View>
                    <Text style={{ color: palette.text, fontSize: 13, fontWeight: "700", textAlign: "center" }}>
                      {item.title}
                    </Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      {unlocked && <AppIcon name="check" size={12} color={tint} />}
                      <Text
                        style={[
                          { color: unlocked ? tint : palette.muted, fontSize: 11, fontWeight: "600" },
                          typography.tabularNums,
                        ]}
                      >
                        {unlocked ? "Conquistado" : `Meta: ${item.req} marcos`}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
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
  content: { padding: 16, gap: 14, paddingBottom: 30 },
  featuredCard: {
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10 },
  stampCard: {
    width: "48.5%",
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    gap: 8,
  },
  stampSeal: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
});
