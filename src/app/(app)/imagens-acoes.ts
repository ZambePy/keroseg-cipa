"use server";

import { revalidatePath } from "next/cache";
import { apagarImagem, enviarImagem } from "@/lib/arquivos";
import { MENSAGEM_IMAGEM, conferirImagem } from "@/lib/cadastro/imagem";
import { atualizarPerfil, definirLogoEmpresa } from "@/lib/dados";
import { lerSessaoPainel } from "@/lib/sessao";
import { esquemaNomePerfil } from "@/lib/validacao";

/*
 * Logo da empresa (só a KeroSeg) e perfil de quem usa o painel (cada um mexe só no seu).
 * A imagem chega já reduzida pelo navegador; aqui ela é conferida de novo antes de guardar.
 */

export interface EstadoImagem {
  ok: boolean;
  erro?: string;
}

export interface EstadoNome {
  salvo?: number;
  erro?: string;
  valor?: string;
}

const SEM_BANCO = "Na demonstração nada é gravado. Com o banco ligado, isto funciona.";
const FALHOU = "Não foi possível guardar a imagem agora. Tente de novo.";

async function lerImagem(dados: FormData) {
  const arquivo = dados.get("imagem");
  if (!(arquivo instanceof File)) return { ok: false as const, erro: MENSAGEM_IMAGEM.vazia };
  const bytes = new Uint8Array(await arquivo.arrayBuffer());
  const tipo = conferirImagem(bytes);
  if (!tipo.ok) return { ok: false as const, erro: MENSAGEM_IMAGEM[tipo.erro] };
  return { ok: true as const, bytes, tipo };
}

export async function enviarLogo(empresaId: string, dados: FormData): Promise<EstadoImagem> {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") return { ok: false, erro: "Só a KeroSeg muda a logo da empresa." };
  if (!sessao.userId) return { ok: false, erro: SEM_BANCO };
  const imagem = await lerImagem(dados);
  if (!imagem.ok) return imagem;
  const guardada = await enviarImagem("logos", imagem.bytes, imagem.tipo);
  if (!guardada.ok) return { ok: false, erro: FALHOU };
  const r = await definirLogoEmpresa(empresaId, guardada.caminho, sessao.userId);
  if (!r.ok) {
    await apagarImagem(guardada.caminho);
    return { ok: false, erro: r.erro === "demonstracao" ? SEM_BANCO : "Empresa não encontrada." };
  }
  await apagarImagem(r.anterior);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function removerLogo(empresaId: string): Promise<EstadoImagem> {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") return { ok: false, erro: "Só a KeroSeg muda a logo da empresa." };
  const r = await definirLogoEmpresa(empresaId, null, sessao.userId);
  if (!r.ok) return { ok: false, erro: r.erro === "demonstracao" ? SEM_BANCO : "Empresa não encontrada." };
  await apagarImagem(r.anterior);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function enviarFoto(dados: FormData): Promise<EstadoImagem> {
  const sessao = await lerSessaoPainel();
  if (!sessao) return { ok: false, erro: "Entre de novo para mudar a foto." };
  if (!sessao.userId) return { ok: false, erro: SEM_BANCO };
  const imagem = await lerImagem(dados);
  if (!imagem.ok) return imagem;
  const guardada = await enviarImagem("fotos", imagem.bytes, imagem.tipo);
  if (!guardada.ok) return { ok: false, erro: FALHOU };
  const r = await atualizarPerfil(sessao.userId, { fotoCaminho: guardada.caminho });
  if (!r.ok) {
    await apagarImagem(guardada.caminho);
    return { ok: false, erro: FALHOU };
  }
  await apagarImagem(r.fotoAnterior);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removerFoto(): Promise<EstadoImagem> {
  const sessao = await lerSessaoPainel();
  if (!sessao) return { ok: false, erro: "Entre de novo para mudar a foto." };
  const r = await atualizarPerfil(sessao.userId, { fotoCaminho: null });
  if (!r.ok) return { ok: false, erro: r.erro === "demonstracao" ? SEM_BANCO : FALHOU };
  await apagarImagem(r.fotoAnterior);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function salvarNome(_anterior: EstadoNome, dados: FormData): Promise<EstadoNome> {
  const sessao = await lerSessaoPainel();
  const bruto = String(dados.get("nome") ?? "");
  if (!sessao) return { erro: "Entre de novo para mudar o nome.", valor: bruto };
  const nome = esquemaNomePerfil.safeParse(bruto);
  if (!nome.success) return { erro: nome.error.issues[0]?.message ?? "Nome inválido.", valor: bruto };
  const r = await atualizarPerfil(sessao.userId, { nome: nome.data });
  if (!r.ok) return { erro: r.erro === "demonstracao" ? SEM_BANCO : "Não foi possível salvar agora.", valor: bruto };
  revalidatePath("/", "layout");
  return { salvo: Date.now(), valor: nome.data };
}
