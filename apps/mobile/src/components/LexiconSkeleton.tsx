import React from "react";
import { StyleSheet, View } from "react-native";
import type { VocabPalette } from "../theme/palettes";

interface Props {
  palette: VocabPalette;
  rows?: number;
}

export function LexiconSkeleton({ palette, rows = 3 }: Props) {
  return (
    <View style={styles.wrap} accessibilityLabel="Carregando verbetes">
      {Array.from({ length: rows }).map((_, idx) => (
        <View
          key={idx}
          style={[
            styles.card,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
              borderRadius: palette.cardRadius,
            },
          ]}
        >
          <View style={[styles.lemmaBar, { backgroundColor: palette.surfaceAlt }]} />
          <View style={[styles.ipaBar, { backgroundColor: palette.surfaceAlt }]} />
          <View style={[styles.defBar, { backgroundColor: palette.surfaceAlt }]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  lemmaBar: {
    height: 18,
    width: "44%",
    borderRadius: 6,
  },
  ipaBar: {
    height: 12,
    width: "28%",
    borderRadius: 6,
  },
  defBar: {
    height: 14,
    width: "86%",
    borderRadius: 6,
  },
});
