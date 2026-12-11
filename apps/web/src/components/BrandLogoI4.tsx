interface Props {
  variant?: "header" | "inline";
  size?: number;
  loop?: boolean;
}

/**
 * Símbolo vetorial oficial I4 (capa sálvia, páginas pautadas, marcador dourado e V caligráfico).
 */
export function BrandLogoI4({ variant = "header", size, loop = false }: Props) {
  const width = size ?? (variant === "header" ? 38 : 22);
  const height = Math.round(width * (132 / 190));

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
    </svg>
  );
}
