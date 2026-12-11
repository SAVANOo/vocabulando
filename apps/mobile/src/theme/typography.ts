import { Platform } from "react-native";

export const typography = {
  serif: Platform.select({
    ios: "Georgia",
    android: "serif",
    default: "Georgia",
  }),
  mono: Platform.select({
    ios: "Menlo",
    android: "monospace",
    default: "monospace",
  }),
  tabularNums: {
    fontVariant: ["tabular-nums"] as const,
  },
};
