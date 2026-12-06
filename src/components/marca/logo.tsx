import Image from "next/image";
import { cn } from "@/lib/utils";

/*
 * Logo da KeroSeg, sempre a imagem com fundo transparente (nunca recriado com fonte,
 * nunca dentro de uma plaquinha). Em public/marca:
 *   - keroseg-logo-*.png            para fundo claro (gerado do recorte original)
 *   - keroseg-logo-*-escuro.png     para fundo azul-marinho / tema escuro: as letras
 *     azuis vêm clareadas, senão o "Kero" some. Provisório até o cliente mandar o SVG.
 *   - keroseg-escudo-transparente.png  só o escudo, que funciona em qualquer fundo.
 */

const ARQUIVOS = {
  horizontal: { claro: "/marca/keroseg-logo-horizontal.png", escuro: "/marca/keroseg-logo-horizontal-escuro.png", largura: 900, altura: 287 },
  vertical: { claro: "/marca/keroseg-logo-vertical.png", escuro: "/marca/keroseg-logo-vertical-escuro.png", largura: 640, altura: 608 },
  escudo: { claro: "/marca/keroseg-escudo-transparente.png", escuro: "/marca/keroseg-escudo-transparente.png", largura: 256, altura: 256 },
} as const;

export interface LogoProps {
  versao?: keyof typeof ARQUIVOS;
  /** Altura exibida em px; a largura sai da proporção do arquivo. */
  altura: number;
  /**
   * "auto": claro no tema claro, escuro no tema escuro (padrão).
   * "escuro": sempre a versão para fundo escuro (barra lateral, painel do login).
   */
  fundo?: "auto" | "escuro";
  className?: string;
  prioridade?: boolean;
}

export function Logo({ versao = "horizontal", altura, fundo = "auto", className, prioridade = false }: LogoProps) {
  const a = ARQUIVOS[versao];
  const largura = Math.round((a.largura / a.altura) * altura);
  const alt = "KeroSeg Segurança do Trabalho";
  const estilo = { width: largura, height: altura };

  if (fundo === "escuro" || a.claro === a.escuro) {
    return (
      <span className={cn("inline-flex shrink-0", className)}>
        <Image src={a.escuro} alt={alt} width={largura} height={altura} priority={prioridade} style={estilo} />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex shrink-0", className)}>
      <Image src={a.claro} alt={alt} width={largura} height={altura} priority={prioridade} className="block dark:hidden" style={estilo} />
      <Image src={a.escuro} alt="" aria-hidden width={largura} height={altura} priority={prioridade} className="hidden dark:block" style={estilo} />
    </span>
  );
}
