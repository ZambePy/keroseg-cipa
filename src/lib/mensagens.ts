import type { ErroVoto } from "@/lib/dados/tipos";

/** Textos dos erros da votação, no tom da KeroSeg e sem jargão. */
export const MENSAGEM_ERRO: Record<ErroVoto, string> = {
  credenciais: "CPF ou data de nascimento não conferem.",
  ja_votou: "Você já votou. Cada pessoa vota uma vez só.",
  fora_do_periodo: "A votação não está aberta agora.",
  bloqueado: "Muitas tentativas. Tente de novo em 15 minutos ou procure o RH.",
  sessao_invalida: "Sua sessão expirou. Entre de novo para votar.",
  candidato_invalido: "Essa opção não existe nesta eleição.",
  link_invalido: "Confira o link enviado pela sua empresa.",
};
