/**
 * CPF e CNPJ: limpeza, dígitos verificadores, validação, máscara e formatação.
 * Portado do protótipo (cpfDV, cnpjDV, maskCPF, maskCNPJ, fCPF, mCPF).
 */

/** Só os dígitos. */
export function digitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** Completa os 9 primeiros dígitos de um CPF com os 2 verificadores. */
export function cpfComDigitos(base9: string): string {
  const b = digitos(base9);
  if (b.length !== 9) throw new Error("A base do CPF precisa de 9 dígitos.");
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(b[i]) * (10 - i);
  const d1 = ((soma * 10) % 11) % 10;
  soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(b[i]) * (11 - i);
  soma += d1 * 2;
  const d2 = ((soma * 10) % 11) % 10;
  return `${b}${d1}${d2}`;
}

/** CPF válido: 11 dígitos, não repetidos, verificadores corretos. */
export function cpfValido(valor: string): boolean {
  const c = digitos(valor);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  return cpfComDigitos(c.slice(0, 9)) === c;
}

/** Completa os 12 primeiros dígitos de um CNPJ com os 2 verificadores. */
export function cnpjComDigitos(base12: string): string {
  const b = digitos(base12);
  if (b.length !== 12) throw new Error("A base do CNPJ precisa de 12 dígitos.");
  const p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const p2 = [6, ...p1];
  const dv = (x: string, pesos: number[]) => {
    const s = x.split("").reduce((acc, n, i) => acc + Number(n) * (pesos[i] ?? 0), 0) % 11;
    return s < 2 ? 0 : 11 - s;
  };
  const d1 = dv(b, p1);
  const d2 = dv(`${b}${d1}`, p2);
  return `${b}${d1}${d2}`;
}

/** CNPJ válido: 14 dígitos, não repetidos, verificadores corretos. */
export function cnpjValido(valor: string): boolean {
  const c = digitos(valor);
  if (c.length !== 14 || /^(\d)\1{13}$/.test(c)) return false;
  return cnpjComDigitos(c.slice(0, 12)) === c;
}

/** Máscara de digitação do CPF: 000.000.000-00 (aceita entrada parcial). */
export function mascararCpf(valor: string): string {
  const v = digitos(valor).slice(0, 11);
  return v
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

/** Máscara de digitação do CNPJ: 00.000.000/0000-00 (aceita entrada parcial). */
export function mascararCnpj(valor: string): string {
  const v = digitos(valor).slice(0, 14);
  return v
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

/** CPF parcialmente oculto para exibição, no formato do plano: 123.456.870-26 vira ***.870-26. */
export function cpfFinal(valor: string): string {
  const c = digitos(valor);
  if (c.length !== 11) return "";
  return `***.${c.slice(6, 9)}-${c.slice(9)}`;
}
