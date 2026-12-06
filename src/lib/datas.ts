/**
 * Datas digitadas pelo eleitor (dd/mm/aaaa). O fuso e a formatação de
 * início e fim da votação entram na Fase 1/2, com date-fns-tz.
 */

/** Máscara de digitação da data: dd/mm/aaaa (aceita entrada parcial). */
export function mascararData(valor: string): string {
  const v = valor.replace(/\D/g, "").slice(0, 8);
  return v.replace(/(\d{2})(\d)/, "$1/$2").replace(/(\d{2})\/(\d{2})(\d)/, "$1/$2/$3");
}

/**
 * Converte dd/mm/aaaa para aaaa-mm-dd (formato do Postgres `date`).
 * Devolve null se a data não existir (31/02, 00/01 etc.).
 */
export function dataBrParaIso(valor: string): string | null {
  const m = valor.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const [, dd, mm, aaaa] = m as unknown as [string, string, string, string]; // o regex garante os 3 grupos
  const dia = Number(dd);
  const mes = Number(mm);
  const ano = Number(aaaa);
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  if (d.getUTCFullYear() !== ano || d.getUTCMonth() !== mes - 1 || d.getUTCDate() !== dia) return null;
  return `${aaaa}-${mm}-${dd}`;
}
