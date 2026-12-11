import React, { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Pressable, StyleSheet, Text } from "react-native";
import type { VocabPalette } from "../theme/palettes";
import { typography } from "../theme/typography";
import { BrandLogoAnimated } from "./BrandLogoAnimated";

interface Props {
  palette: VocabPalette;
  onDone: () => void;
}

export function SplashBookIntro({ palette, onDone }: Props) {
  const [wordOpacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (!active) return;
      if (reduceMotion) {
        wordOpacity.setValue(1);
        return;
      }
      Animated.timing(wordOpacity, {
        toValue: 1,
        duration: 380,
        delay: 780,
        useNativeDriver: true,
      }).start();
    });
    return () => {
      active = false;
    };
  }, [wordOpacity]);

  return (
    <Pressable style={[styles.container, { backgroundColor: palette.bg }]} onPress={onDone}>
      <BrandLogoAnimated palette={palette} variant="splash" size={210} onDone={onDone} />

      <Animated.Text
        style={[
          styles.brandWord,
          { color: palette.accent, opacity: wordOpacity, fontFamily: typography.serif },
        ]}
      >
        Vocabulando
      </Animated.Text>
      <Text style={[styles.tapHint, { color: palette.muted }]}>Toque para entrar</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  brandWord: {
    marginTop: 14,
    fontSize: 24,
    fontWeight: "600",
    letterSpacing: 1.2,
  },
  tapHint: {
    position: "absolute",
    bottom: 40,
    fontSize: 12,
    letterSpacing: 0.6,
  },
});
