import { getActiveSeason, type SeasonId } from "@vocabulando/domain";

interface Props {
  variant?: "header" | "inline";
  size?: number;
  loop?: boolean;
  season?: SeasonId | null;
  showSeasonal?: boolean;
}

/**
 * Símbolo vetorial oficial I4 (capa sálvia, páginas pautadas, marcador dourado e V caligráfico),
 * com ornamentos editoriais sazonais para 6 datas do ano (expiração automática).
 */
export function BrandLogoI4({
  variant = "header",
  size,
  loop = false,
  season,
  showSeasonal,
}: Props) {
  const width = size ?? (variant === "header" ? 42 : 22);
  const height = Math.round(width * (132 / 190));
  const resolved = season !== undefined ? season : getActiveSeason();
  const activeSeason: SeasonId | null =
    showSeasonal === false || (variant === "inline" && width < 28) ? null : resolved;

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

      {activeSeason === "christmas" && (
        <g aria-hidden="true">
          <path d="M34 26 C38 8, 56 4, 68 15 L63 26 Z" fill="#b42318" />
          <rect x="31" y="23" width="36" height="6" rx="3" fill="#f6f3ec" stroke="var(--border)" strokeWidth="1" />
          <circle cx="69" cy="15" r="3.5" fill="#f6f3ec" stroke="var(--border)" strokeWidth="1" />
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

      {activeSeason === "new-year" && (
        <g aria-hidden="true">
          <path
            className="i4-star-twinkle"
            d="M148 16 L151 23 L158 26 L151 29 L148 36 L145 29 L138 26 L145 23 Z"
            fill="#e8b86d"
          />
          <path d="M132 16 C137 19, 141 21, 145 24" stroke="#f6f3ec" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="164" y1="14" x2="164" y2="22" stroke="#e8b86d" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="160" y1="18" x2="168" y2="18" stroke="#e8b86d" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}

      {activeSeason === "carnival" && (
        <g aria-hidden="true">
          <path
            d="M35 20 C40 13, 47 13, 51 18 C55 13, 62 13, 67 20 C63 25, 56 24, 51 21 C46 24, 39 25, 35 20 Z"
            fill="var(--gold)"
            fillOpacity="0.25"
            stroke="var(--gold)"
            strokeWidth="1.6"
          />
          <path d="M142 14 C147 11, 150 18, 155 15" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M146 21 C151 18, 155 25, 160 22" stroke="var(--gold)" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M150 28 C155 25, 159 31, 164 28" stroke="#b42318" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}

      {activeSeason === "easter" && (
        <g aria-hidden="true">
          <path
            d="M44 26 C42 12, 46 6, 49 6 C52 6, 54 14, 52 26"
            stroke="var(--gold)"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="var(--surface)"
          />
          <path
            d="M56 26 C55 14, 58 6, 61 6 C64 6, 67 12, 65 26"
            stroke="var(--gold)"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="var(--surface)"
          />
        </g>
      )}

      {activeSeason === "junina" && (
        <g aria-hidden="true">
          <path d="M30 16 Q95 25 160 16" stroke="var(--muted)" strokeWidth="1.2" fill="none" />
          <polygon points="44,18 52,19 48,26" fill="#b42318" />
          <polygon points="68,20 76,21 72,28" fill="var(--gold)" />
          <polygon points="114,21 122,20 118,28" fill="var(--accent)" />
          <polygon points="138,19 146,18 142,26" fill="var(--gold)" />
        </g>
      )}

      {activeSeason === "halloween" && (
        <g aria-hidden="true">
          <path d="M30 25 L66 25" stroke="#232834" strokeWidth="3" strokeLinecap="round" />
          <polygon points="38,24 49,5 59,24" fill="#232834" />
          <rect x="42" y="20" width="13" height="4" fill="#f59e0b" />
          <path d="M153 13 A7 7 0 1 0 161 23 A5.5 5.5 0 1 1 153 13 Z" fill="#f59e0b" />
        </g>
      )}
    </svg>
  );
}
