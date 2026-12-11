import type { AppIconName } from "../components/AppIcon";

export interface ThemeVisual {
  id: string;
  label: string;
  tint: string;
  tintDay: string;
  tintNight: string;
  icon: AppIconName;
}

const THEME_VISUALS: Record<string, ThemeVisual> = {
  "cinema-arte": {
    id: "cinema-arte",
    label: "Cinema & Arte",
    tint: "#8F4A28",
    tintDay: "#8F4A28",
    tintNight: "#E09B76",
    icon: "film",
  },
  "escola-estudo": {
    id: "escola-estudo",
    label: "Escola & Estudo",
    tint: "#2E5A78",
    tintDay: "#2E5A78",
    tintNight: "#7BA7C7",
    icon: "graduation",
  },
  "ferias-praia": {
    id: "ferias-praia",
    label: "Férias & Praia",
    tint: "#1F5F8B",
    tintDay: "#1F5F8B",
    tintNight: "#6FB6E8",
    icon: "sun",
  },
  "trabalho-negocios": {
    id: "trabalho-negocios",
    label: "Trabalho & Negócios",
    tint: "#285E61",
    tintDay: "#285E61",
    tintNight: "#76C1C4",
    icon: "briefcase",
  },
  "tecnologia-digital": {
    id: "tecnologia-digital",
    label: "Tecnologia & Digital",
    tint: "#365372",
    tintDay: "#365372",
    tintNight: "#86ADDA",
    icon: "cpu",
  },
  "saude-bem-estar": {
    id: "saude-bem-estar",
    label: "Saúde & Bem-estar",
    tint: "#246A52",
    tintDay: "#246A52",
    tintNight: "#67B897",
    icon: "heart",
  },
  "gastronomia-casa": {
    id: "gastronomia-casa",
    label: "Gastronomia & Casa",
    tint: "#8A5A10",
    tintDay: "#8A5A10",
    tintNight: "#E2B05B",
    icon: "coffee",
  },
  geral: {
    id: "geral",
    label: "Uso Geral",
    tint: "#246A52",
    tintDay: "#246A52",
    tintNight: "#67B897",
    icon: "book",
  },
};

export function getThemeVisual(themeId?: string): ThemeVisual {
  if (themeId && THEME_VISUALS[themeId]) {
    return THEME_VISUALS[themeId];
  }
  return THEME_VISUALS.geral!;
}

export function getThemeTint(themeId: string | undefined, isDark: boolean): string {
  const visual = getThemeVisual(themeId);
  return isDark ? visual.tintNight : visual.tintDay;
}
