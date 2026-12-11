/**
 * Determina se a data informada (ou atual) está na janela sazonal de Natal,
 * ativa exclusivamente de 1º de dezembro até 6 de janeiro inclusive (calendário local).
 */
export function isChristmasSeason(now: Date = new Date()): boolean {
  const month = now.getMonth();
  const day = now.getDate();
  return (month === 11 && day >= 1) || (month === 0 && day <= 6);
}
