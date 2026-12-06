import { format, formatDistanceToNowStrict, isBefore } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";

/** Fuso de todas as datas mostradas na tela. O banco guarda em timestamptz. */
export const FUSO = "America/Sao_Paulo";

function local(iso: string): Date {
  return toZonedTime(new Date(iso), FUSO);
}

/** 07/12 às 07:00 */
export function dataHoraCurta(iso: string): string {
  return format(local(iso), "dd/MM 'às' HH:mm", { locale: ptBR });
}

/** 07/12/2026 às 07:00 */
export function dataHoraLonga(iso: string): string {
  return format(local(iso), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
}

/** sábado, 7 de dezembro, 07:00 */
export function dataHoraExtensa(iso: string): string {
  return format(local(iso), "EEEE, d 'de' MMMM, HH:mm", { locale: ptBR });
}

/** 07/12/2026 (de aaaa-mm-dd ou ISO) */
export function dataCurta(valor: string): string {
  const d = valor.length === 10 ? new Date(`${valor}T12:00:00`) : local(valor);
  return format(d, "dd/MM/yyyy", { locale: ptBR });
}

/** 07/12 */
export function diaMes(valor: string): string {
  const d = valor.length === 10 ? new Date(`${valor}T12:00:00`) : local(valor);
  return format(d, "dd/MM", { locale: ptBR });
}

/** "em 3 horas" / "há 2 dias" */
export function relativo(iso: string): string {
  const d = new Date(iso);
  const txt = formatDistanceToNowStrict(d, { locale: ptBR });
  return isBefore(d, new Date()) ? `há ${txt}` : `em ${txt}`;
}

/** Valor para <input type="datetime-local"> no fuso de São Paulo. */
export function paraInputLocal(iso: string): string {
  return format(local(iso), "yyyy-MM-dd'T'HH:mm");
}

/** De <input type="datetime-local"> (fuso de São Paulo) para ISO com -03:00. */
export function deInputLocal(valor: string): string {
  // Brasil não tem horário de verão desde 2019; -03:00 é fixo para America/Sao_Paulo.
  return `${valor}:00-03:00`;
}
