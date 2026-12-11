import React, { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing } from "react-native";
import Svg, { Circle, G, Line, Path, Polygon, Rect } from "react-native-svg";
import { getActiveSeason, type SeasonId } from "@vocabulando/domain";
import type { VocabPalette } from "../theme/palettes";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface BrandLogoAnimatedProps {
  palette: VocabPalette;
  variant?: "splash" | "inline";
  size?: number;
  loop?: boolean;
  season?: SeasonId | null;
  showSeasonal?: boolean;
  onDone?: () => void;
}

/**
 * Símbolo vetorial oficial I4:
 * Capa sálvia -> páginas pautadas abrem em leque rotacional -> marcador dourado ->
 * traço caligráfico do "V" em stroke-dashoffset -> ponto dourado.
 */
export function BrandLogoAnimated({
  palette,
  variant = "splash",
  size,
  loop = false,
  season,
  showSeasonal,
  onDone,
}: BrandLogoAnimatedProps) {
  const isInline = variant === "inline";
  const width = size ?? (isInline ? 28 : 210);
  const height = Math.round(width * (132 / 190));
  const resolvedSeason = season !== undefined ? season : getActiveSeason();
  const activeSeason: SeasonId | null =
    showSeasonal === false || (isInline && width < 28) ? null : resolvedSeason;

  const [reduceMotion, setReduceMotion] = useState(false);
  const [coverScale] = useState(() => new Animated.Value(isInline ? 1 : 0.86));
  const [coverOpacity] = useState(() => new Animated.Value(isInline ? 1 : 0));
  const [pagesOpacity] = useState(() => new Animated.Value(isInline ? 1 : 0));
  const [fanAngle] = useState(() => new Animated.Value(isInline ? 0 : 1));
  const [ribbonOpacity] = useState(() => new Animated.Value(isInline ? 1 : 0));
  const [v1Offset] = useState(() => new Animated.Value(isInline && !loop ? 0 : 95));
  const [v2Offset] = useState(() => new Animated.Value(isInline && !loop ? 0 : 95));
  const [dotScale] = useState(() => new Animated.Value(isInline && !loop ? 1 : 0));
  const [sparkScale] = useState(() => new Animated.Value(0.5));
  const [sparkOpacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", (enabled) => {
      setReduceMotion(enabled);
    });
    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      coverScale.setValue(1);
      coverOpacity.setValue(1);
      pagesOpacity.setValue(1);
      fanAngle.setValue(0);
      ribbonOpacity.setValue(1);
      v1Offset.setValue(0);
      v2Offset.setValue(0);
      dotScale.setValue(1);
      sparkOpacity.setValue(0);
      if (!isInline && onDone) {
        const timer = setTimeout(onDone, 350);
        return () => clearTimeout(timer);
      }
      return;
    }

    if (isInline && !loop) {
      coverScale.setValue(1);
      coverOpacity.setValue(1);
      pagesOpacity.setValue(1);
      fanAngle.setValue(0);
      ribbonOpacity.setValue(1);
      v1Offset.setValue(0);
      v2Offset.setValue(0);
      dotScale.setValue(1);
      return;
    }

    if (isInline && loop) {
      const cycle = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(v1Offset, { toValue: 95, duration: 10, useNativeDriver: false }),
            Animated.timing(v2Offset, { toValue: 95, duration: 10, useNativeDriver: false }),
            Animated.timing(dotScale, { toValue: 0, duration: 10, useNativeDriver: true }),
          ]),
          Animated.timing(v1Offset, {
            toValue: 0,
            duration: 380,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
          }),
          Animated.timing(v2Offset, {
            toValue: 0,
            duration: 380,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
          }),
          Animated.spring(dotScale, { toValue: 1, friction: 6, useNativeDriver: true }),
          Animated.delay(550),
        ]),
      );
      cycle.start();
      return () => cycle.stop();
    }

    const splashSeq = Animated.sequence([
      Animated.parallel([
        Animated.timing(coverOpacity, {
          toValue: 1,
          duration: 340,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(coverScale, {
          toValue: 1,
          friction: 7,
          tension: 65,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(pagesOpacity, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(fanAngle, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(ribbonOpacity, {
          toValue: 1,
          duration: 320,
          delay: 100,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(v1Offset, {
        toValue: 0,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(v2Offset, {
        toValue: 0,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.parallel([
        Animated.spring(dotScale, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.parallel([
            Animated.timing(sparkOpacity, { toValue: 0.72, duration: 200, useNativeDriver: true }),
            Animated.timing(sparkScale, { toValue: 1.45, duration: 440, useNativeDriver: true }),
          ]),
          Animated.timing(sparkOpacity, { toValue: 0, duration: 240, useNativeDriver: true }),
        ]),
      ]),
      Animated.delay(420),
    ]);

    splashSeq.start(({ finished }) => {
      if (finished && onDone) onDone();
    });

    return () => splashSeq.stop();
  }, [
    coverOpacity,
    coverScale,
    dotScale,
    fanAngle,
    isInline,
    loop,
    onDone,
    pagesOpacity,
    reduceMotion,
    ribbonOpacity,
    sparkOpacity,
    sparkScale,
    v1Offset,
    v2Offset,
  ]);

  const leftFanRotate = fanAngle.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 10],
  });
  const rightFanRotate = fanAngle.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  return (
    <Animated.View
      style={{
        opacity: coverOpacity,
        transform: [{ scale: coverScale }],
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg width={width} height={height} viewBox="0 0 190 132" fill="none">
        <Rect x={24} y={24} width={142} height={88} rx={9} fill={palette.accent} />

        <AnimatedG opacity={pagesOpacity}>
          <AnimatedG rotation={leftFanRotate} origin="95, 106">
            <Path
              d="M95 106 L31 98 L31 30 L95 38 Z"
              fill={palette.surfaceAlt}
              stroke={palette.border}
            />
            <Path
              d="M95 106 L38 92 L38 24 L95 36 Z"
              fill={palette.surface}
              stroke={palette.border}
            />
            <Line
              x1={48}
              y1={43}
              x2={82}
              y2={48}
              stroke={palette.border}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <Line
              x1={48}
              y1={56}
              x2={78}
              y2={60}
              stroke={palette.border}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </AnimatedG>

          <AnimatedG rotation={rightFanRotate} origin="95, 106">
            <Path
              d="M95 106 L159 98 L159 30 L95 38 Z"
              fill={palette.surfaceAlt}
              stroke={palette.border}
            />
            <Path
              d="M95 106 L152 92 L152 24 L95 36 Z"
              fill={palette.surface}
              stroke={palette.border}
            />
            <Line
              x1={108}
              y1={48}
              x2={142}
              y2={43}
              stroke={palette.border}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <Line
              x1={112}
              y1={60}
              x2={142}
              y2={56}
              stroke={palette.border}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </AnimatedG>
        </AnimatedG>

        <AnimatedG opacity={ribbonOpacity}>
          <Polygon points="134,104 146,104 146,125 140,118 134,125" fill={palette.gold} />
        </AnimatedG>

        <AnimatedPath
          d="M67 35 L95 89"
          stroke={palette.accent}
          strokeWidth={8.5}
          strokeLinecap="round"
          strokeDasharray={95}
          strokeDashoffset={v1Offset}
        />
        <AnimatedPath
          d="M95 89 L124 39"
          stroke={palette.success}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={95}
          strokeDashoffset={v2Offset}
        />

        {!isInline ? (
          <AnimatedCircle
            cx={124}
            cy={27}
            r={10}
            stroke={palette.gold}
            strokeWidth={2}
            opacity={sparkOpacity}
            scale={sparkScale}
            origin="124, 27"
          />
        ) : null}
        <AnimatedCircle
          cx={124}
          cy={27}
          r={4.5}
          fill={palette.gold}
          scale={dotScale}
          origin="124, 27"
        />

        {activeSeason === "christmas" && (
          <G>
            {/* Gorro Natalino Editorial (vermelho-vinho + barra papel creme) */}
            <Path d="M34 26 C38 8, 56 4, 68 15 L63 26 Z" fill="#B42318" />
            <Rect x={31} y={23} width={36} height={6} rx={3} fill="#F6F3EC" stroke={palette.border} strokeWidth={1} />
            <Circle cx={69} cy={15} r={3.5} fill="#F6F3EC" stroke={palette.border} strokeWidth={1} />
          </G>
        )}

        {activeSeason === "new-year" && (
          <G>
            {/* Estrela-cometa / Sparkburst champagne + marfim */}
            <Path d="M148 16 L151 23 L158 26 L151 29 L148 36 L145 29 L138 26 L145 23 Z" fill="#E8B86D" />
            <Path d="M132 16 C137 19, 141 21, 145 24" stroke="#F6F3EC" strokeWidth={1.6} strokeLinecap="round" />
            <Line x1={164} y1={14} x2={164} y2={22} stroke="#E8B86D" strokeWidth={1.5} strokeLinecap="round" />
            <Line x1={160} y1={18} x2={168} y2={18} stroke="#E8B86D" strokeWidth={1.5} strokeLinecap="round" />
          </G>
        )}

        {activeSeason === "carnival" && (
          <G>
            {/* Máscara geométrica minimalista + 3 serpentinas vetoriais finas */}
            <Path
              d="M35 20 C40 13, 47 13, 51 18 C55 13, 62 13, 67 20 C63 25, 56 24, 51 21 C46 24, 39 25, 35 20 Z"
              fill={palette.gold}
              fillOpacity={0.25}
              stroke={palette.gold}
              strokeWidth={1.6}
            />
            <Path d="M142 14 C147 11, 150 18, 155 15" stroke={palette.accent} strokeWidth={1.6} strokeLinecap="round" />
            <Path d="M146 21 C151 18, 155 25, 160 22" stroke={palette.gold} strokeWidth={1.6} strokeLinecap="round" />
            <Path d="M150 28 C155 25, 159 31, 164 28" stroke="#B42318" strokeWidth={1.5} strokeLinecap="round" />
          </G>
        )}

        {activeSeason === "easter" && (
          <G>
            {/* Orelhas geométricas minimalistas em traço fino */}
            <Path
              d="M44 26 C42 12, 46 6, 49 6 C52 6, 54 14, 52 26"
              stroke={palette.gold}
              strokeWidth={1.8}
              strokeLinecap="round"
              fill={palette.surface}
            />
            <Path
              d="M56 26 C55 14, 58 6, 61 6 C64 6, 67 12, 65 26"
              stroke={palette.gold}
              strokeWidth={1.8}
              strokeLinecap="round"
              fill={palette.surface}
            />
          </G>
        )}

        {activeSeason === "junina" && (
          <G>
            {/* Filete minimalista de bandeirinhas geométricas */}
            <Path d="M30 16 Q95 25 160 16" stroke={palette.muted} strokeWidth={1.2} fill="none" />
            <Polygon points="44,18 52,19 48,26" fill="#B42318" />
            <Polygon points="68,20 76,21 72,28" fill={palette.gold} />
            <Polygon points="114,21 122,20 118,28" fill={palette.accent} />
            <Polygon points="138,19 146,18 142,26" fill={palette.gold} />
          </G>
        )}

        {activeSeason === "halloween" && (
          <G>
            {/* Chapéu pontudo geométrico grafite com fivela âmbar + meia-lua */}
            <Path d="M30 25 L66 25" stroke="#232834" strokeWidth={3} strokeLinecap="round" />
            <Polygon points="38,24 49,5 59,24" fill="#232834" />
            <Rect x={42} y={20} width={13} height={4} fill="#F59E0B" />
            <Path
              d="M153 13 A7 7 0 1 0 161 23 A5.5 5.5 0 1 1 153 13 Z"
              fill="#F59E0B"
            />
          </G>
        )}
      </Svg>
    </Animated.View>
  );
}
