import { isChristmasSeason } from "@vocabulando/domain";

interface Props {
  variant?: "header" | "inline";
  size?: number;
  loop?: boolean;
  showSeasonal?: boolean;
}

function resolveSeasonalFlag(override?: boolean): boolean {
  if (typeof override === "boolean") return override;
  if (typeof window !== "undefined") {
    const param = new URLSearchParams(window.location.search).get("season");
    if (param === "christmas") return true;
    if (param === "off") return false;
  }
  return isChristmasSeason();
}

/**
 * Símbolo vetorial oficial I4 (capa sálvia, páginas pautadas, marcador dourado e V caligráfico),
 * com gorro natalino editorial e estrelas geométricas finas na janela 1 Dez – 6 Jan.
 */
export function BrandLogoI4({ variant = "header", size, loop = false, showSeasonal }: Props) {
  const width = size ?? (variant === "header" ? 42 : 22);
  const height = Math.round(width * (132 / 190));
  const seasonalActive = resolveSeasonalFlag(showSeasonal) && (variant === "header" || width >= 28);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 190 132"
      fill="none"
      aria-hidden="true"
      className={loop ? "i4-loop" : undefined}
    >
      <rect x="24" y="24" width="142" height="88" rx="9" fill="var(--accent)" />
      <path d="M95 106 L31 98 L31 30 L95 38 Z" fill="var(--surface-2)" stroke="var(--border)" />
      <path d="M95 106 L159 98 L159 30 L95 38 Z" fill="var(--surface-2)" stroke="var(--border)" />
      <path d="M95 106 L38 92 L38 24 L95 36 Z" fill="var(--surface)" stroke="var(--border)" />
      <path d="M95 106 L152 92 L152 24 L95 36 Z" fill="var(--surface)" stroke="var(--border)" />
      <polygon points="134,104 146,104 146,125 140,118 134,125" fill="var(--gold)" />
      <path
        className="i4-v1"
        d="M67 35 L95 89"
        stroke="var(--accent)"
        strokeWidth="8.5"
        strokeLinecap="round"
      />
      <path
        className="i4-v2"
        d="M95 89 L124 39"
        stroke="var(--green)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="124" cy="27" r="4.5" fill="var(--gold)" />

      {seasonalActive && (
        <g aria-hidden="true">
          {/* Gorro natalino editorial */}
          <path d="M34 26 C38 8, 56 4, 68 15 L63 26 Z" fill="#b42318" />
          <rect x="31" y="23" width="36" height="6" rx="3" fill="#f6f3ec" stroke="var(--border)" strokeWidth="1" />
          <circle cx="69" cy="15" r="3.5" fill="#f6f3ec" stroke="var(--border)" strokeWidth="1" />
          {/* Par de estrelas geométricas finas douradas */}
          <path
            className="i4-star-twinkle"
            d="M150 10 L152 15 L157 17 L152 19 L150 24 L148 19 L143 17 L148 15 Z"
            stroke="var(--gold)"
            strokeWidth="1.4"
            fill="var(--gold)"
            fillOpacity="0.22"
          />
          <path
            className="i4-star-twinkle"
            d="M167 21 L168.3 24.7 L172 26 L168.3 27.3 L167 31 L165.7 27.3 L162 26 L165.7 24.7 Z"
            stroke="var(--gold)"
            strokeWidth="1.2"
          />
        </g>
      )}
    </svg>
  );
}
