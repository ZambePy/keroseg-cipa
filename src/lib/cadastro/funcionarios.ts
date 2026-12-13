import { cpfValido, digitos } from "@/lib/documentos";
import { dataBrParaIso } from "@/lib/datas";

/*
 * Cadastro de funcionários (área da KeroSeg): regras de um funcionário e leitura da planilha CSV.
 * Roda no servidor (a validação que vale) e não depende de banco. O CPF sai daqui só em dígitos:
 * quem grava transforma em HMAC e nunca guarda o número.
 */

export type CampoFuncionario = "nome" | "cpf" | "nascimento" | "setor" | "funcao" | "admissao";
export const CAMPOS_FUNCIONARIO: CampoFuncionario[] = ["nome", "cpf", "nascimento", "setor", "funcao", "admissao"];

export interface FuncionarioValido {
  nome: string;
  /** 11 dígitos. */
  cpf: string;
  /** aaaa-mm-dd */
  nascimento: string;
  setor: string;
  funcao: string;
  /** aaaa-mm-dd */
  admissao: string;
}

export type ErrosFuncionario = Partial<Record<CampoFuncionario, string>>;

/** Aceita dd/mm/aaaa ou aaaa-mm-dd. Devolve aaaa-mm-dd, ou null se a data não existe. */
export function lerData(valor: string): string | null {
  const v = valor.trim();
  const iso = v.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return dataBrParaIso(`${iso[3]}/${iso[2]}/${iso[1]}`);
  const br = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (br) return dataBrParaIso(`${br[1]!.padStart(2, "0")}/${br[2]!.padStart(2, "0")}/${br[3]}`);
  return null;
}

const limpo = (v: string | undefined) => (v ?? "").replace(/\s+/g, " ").trim();

/** Confere um funcionário. `hoje` em aaaa-mm-dd (horário de Brasília). */
export function conferirFuncionario(
  bruto: Partial<Record<CampoFuncionario, string>>,
  hoje: string,
  opcoes: { exigeCpf?: boolean } = {},
): { ok: true; dados: FuncionarioValido } | { ok: false; erros: ErrosFuncionario } {
  const erros: ErrosFuncionario = {};
  const nome = limpo(bruto.nome);
  const setor = limpo(bruto.setor);
  const funcao = limpo(bruto.funcao);
  const cpf = digitos(bruto.cpf ?? "");
  const nascimento = lerData(bruto.nascimento ?? "");
  const admissao = lerData(bruto.admissao ?? "");

  if (nome.length < 3) erros.nome = "Informe o nome completo.";
  else if (nome.length > 120) erros.nome = "Nome com mais de 120 letras.";
  if (opcoes.exigeCpf !== false && !cpfValido(cpf)) erros.cpf = "CPF inválido.";
  if (!nascimento) erros.nascimento = "Data de nascimento inválida. Use dd/mm/aaaa.";
  else if (nascimento >= hoje) erros.nascimento = "A data de nascimento precisa estar no passado.";
  else if (nascimento < "1900-01-01") erros.nascimento = "Confira o ano de nascimento.";
  if (!setor) erros.setor = "Informe o setor.";
  else if (setor.length > 60) erros.setor = "Setor com mais de 60 letras.";
  if (!funcao) erros.funcao = "Informe a função.";
  else if (funcao.length > 80) erros.funcao = "Função com mais de 80 letras.";
  if (!admissao) erros.admissao = "Data de admissão inválida. Use dd/mm/aaaa.";
  else if (admissao > hoje) erros.admissao = "A admissão não pode estar no futuro.";
  else if (nascimento && admissao <= nascimento) erros.admissao = "A admissão precisa ser depois do nascimento.";

  if (Object.keys(erros).length > 0) return { ok: false, erros };
  return { ok: true, dados: { nome, cpf, nascimento: nascimento!, setor, funcao, admissao: admissao! } };
}

/* ---------- planilha ---------- */

export const LIMITE_LINHAS = 2000;
export const MODELO_CSV =
  "nome;cpf;nascimento;setor;funcao;admissao\nMaria da Silva;000.000.000-00;15/03/1990;Produção;Operadora de máquina;02/01/2020\n";

export interface LinhaValida extends FuncionarioValido {
  /** Número da linha na planilha (a do cabeçalho é a 1). */
  linha: number;
}

export interface LinhaComErro {
  linha: number;
  /** Nome como veio, para a pessoa achar a linha. Nunca o CPF. */
  nome: string;
  mensagens: string[];
}

export interface LeituraPlanilha {
  /** Problema que impede ler a planilha inteira (sem cabeçalho, coluna faltando, grande demais). */
  erroGeral?: string;
  total: number;
  validas: LinhaValida[];
  erros: LinhaComErro[];
}

const semAcento = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");

const COLUNAS: Record<string, CampoFuncionario> = {
  nome: "nome", nomecompleto: "nome", funcionario: "nome",
  cpf: "cpf",
  nascimento: "nascimento", datadenascimento: "nascimento", datanascimento: "nascimento", dtnascimento: "nascimento",
  setor: "setor", departamento: "setor", area: "setor",
  funcao: "funcao", cargo: "funcao",
  admissao: "admissao", datadeadmissao: "admissao", dataadmissao: "admissao", dtadmissao: "admissao",
};

/** Separa uma linha de CSV respeitando aspas ("Silva; João"). */
function separar(linha: string, sep: string): string[] {
  const campos: string[] = [];
  let atual = "";
  let aspas = false;
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i]!;
    if (aspas) {
      if (c === '"' && linha[i + 1] === '"') { atual += '"'; i++; }
      else if (c === '"') aspas = false;
      else atual += c;
    } else if (c === '"') aspas = true;
    else if (c === sep) { campos.push(atual); atual = ""; }
    else atual += c;
  }
  campos.push(atual);
  return campos;
}

/** Lê o CSV (separado por ; , ou tab) e confere linha por linha. Não consulta o banco. */
export function lerPlanilha(texto: string, hoje: string): LeituraPlanilha {
  const vazio = { total: 0, validas: [], erros: [] };
  const linhas = texto.replace(/^\uFEFF/, "").split(/\r\n|\n|\r/);
  const primeira = linhas.findIndex((l) => l.trim() !== "");
  if (primeira === -1) return { ...vazio, erroGeral: "A planilha está vazia." };

  const cabecalho = linhas[primeira]!;
  const sep = [";", "\t", ","].map((s) => [s, cabecalho.split(s).length] as const).sort((a, b) => b[1] - a[1])[0]![0];
  const colunas = separar(cabecalho, sep).map((c) => COLUNAS[semAcento(c)]);
  const faltando = CAMPOS_FUNCIONARIO.filter((c) => !colunas.includes(c));
  if (faltando.length > 0) {
    return { ...vazio, erroGeral: `A primeira linha precisa ter os títulos das colunas. Faltou: ${faltando.join(", ")}.` };
  }

  const corpo = linhas.slice(primeira + 1).map((l, i) => ({ texto: l, linha: primeira + 2 + i })).filter((l) => l.texto.trim() !== "");
  if (corpo.length === 0) return { ...vazio, erroGeral: "A planilha só tem os títulos, sem funcionários." };
  if (corpo.length > LIMITE_LINHAS) return { ...vazio, erroGeral: `A planilha tem mais de ${LIMITE_LINHAS} linhas. Divida em partes.` };

  const validas: LinhaValida[] = [];
  const erros: LinhaComErro[] = [];
  const cpfVisto = new Map<string, number>();
  for (const { texto: l, linha } of corpo) {
    const campos = separar(l, sep);
    const bruto: Partial<Record<CampoFuncionario, string>> = {};
    colunas.forEach((col, i) => { if (col && bruto[col] === undefined) bruto[col] = campos[i] ?? ""; });
    const r = conferirFuncionario(bruto, hoje);
    const mensagens = r.ok ? [] : CAMPOS_FUNCIONARIO.map((c) => r.erros[c]).filter((m): m is string => Boolean(m));
    if (r.ok) {
      const antes = cpfVisto.get(r.dados.cpf);
      if (antes) mensagens.push(`CPF repetido: é o mesmo da linha ${antes}.`);
      else cpfVisto.set(r.dados.cpf, linha);
    }
    if (r.ok && mensagens.length === 0) validas.push({ ...r.dados, linha });
    else erros.push({ linha, nome: limpo(bruto.nome).slice(0, 80) || "(sem nome)", mensagens });
  }
  return { total: corpo.length, validas, erros };
}

/** O dia de hoje em Brasília, aaaa-mm-dd. */
export function hojeEmBrasilia(agora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora);
}
