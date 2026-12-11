export type SeasonId =
  | "christmas"
  | "new-year"
  | "carnival"
  | "easter"
  | "junina"
  | "halloween";

const VALID_SEASONS: ReadonlySet<string> = new Set<SeasonId>([
  "christmas",
  "new-year",
  "carnival",
  "easter",
  "junina",
  "halloween",
]);

/**
 * Calcula a data da Páscoa (calendário local, meia-noite) pelo algoritmo Gregoriano Anônimo.
 */
export function getEasterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

function toLocalDayTimestamp(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function addLocalDays(base: Date, deltaDays: number): number {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + deltaDays).getTime();
}

/**
 * Retorna a data sazonal ativa ou null fora das janelas configuradas.
 * Suporta override via query string `?season=christmas|new-year|carnival|easter|junina|halloween|off`.
 */
export function getActiveSeason(now: Date = new Date(), search?: string): SeasonId | null {
  const effectiveSearch =
    search !== undefined
      ? search
      : typeof globalThis !== "undefined" && "location" in globalThis
        ? ((globalThis as { location?: { search?: string } }).location?.search ?? "")
        : "";

  if (effectiveSearch) {
    const param = new URLSearchParams(effectiveSearch).get("season");
    if (param === "off") return null;
    if (param && VALID_SEASONS.has(param)) {
      return param as SeasonId;
    }
  }

  const month = now.getMonth();
  const day = now.getDate();

  if (month === 11 && day >= 1 && day <= 29) return "christmas";
  if ((month === 11 && day >= 30) || (month === 0 && day <= 6)) return "new-year";
  if (month === 5 && day >= 12 && day <= 29) return "junina";
  if ((month === 9 && day >= 25) || (month === 10 && day <= 2)) return "halloween";

  const todayTs = toLocalDayTimestamp(now);
  const easter = getEasterDate(now.getFullYear());

  if (todayTs >= addLocalDays(easter, -51) && todayTs <= addLocalDays(easter, -46)) {
    return "carnival";
  }
  if (todayTs >= addLocalDays(easter, -3) && todayTs <= addLocalDays(easter, 1)) {
    return "easter";
  }

  return null;
}

export function isChristmasSeason(now: Date = new Date(), search?: string): boolean {
  return getActiveSeason(now, search) === "christmas";
}
