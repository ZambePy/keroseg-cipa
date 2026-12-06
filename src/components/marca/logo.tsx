import Image from "next/image";
import { cn } from "@/lib/utils";

/*
 * Logo da KeroSeg, sempre a imagem (nunca recriado com fonte).
 * Tema claro: PNG com fundo transparente (gerado do recorte, em public/marca).
 * Tema escuro: o recorte original numa plaquinha branca, porque o "Kero" azul
 * some sobre o fundo escuro (docs/identidade-visual.md).
 */

const ARQUIVOS = {
  horizontal: {
    claro: "/marca/keroseg-logo-horizontal.png",
    escuro: "/marca/keroseg-logo-horizontal-recorte.png",
    largura: 900,
    altura: 287,
  },
  vertical: {
    claro: "/marca/keroseg-logo-vertical.png",
    escuro: "/marca/keroseg-logo-vertical-recorte.png",
    largura: 640,
    altura: 608,
  },
  escudo: {
    claro: "/marca/keroseg-escudo-transparente.png",
    escuro: "/marca/keroseg-escudo.png",
    largura: 256,
    altura: 256,
  },
} as const;

export interface LogoProps {
  versao?: keyof typeof ARQUIVOS;
  /** Altura exibida em px; a largura sai da proporção do arquivo. */
  altura: number;
  className?: string;
  prioridade?: boolean;
}

export function Logo({ versao = "horizontal", altura, className, prioridade = false }: LogoProps) {
  const a = ARQUIVOS[versao];
  const largura = Math.round((a.largura / a.altura) * altura);
  const alt = "KeroSeg Segurança do Trabalho";

  return (
    <span className={cn("inline-flex shrink-0", className)}>
      <Image
        src={a.claro}
        alt={alt}
        width={largura}
        height={altura}
        priority={prioridade}
        className="block dark:hidden"
        style={{ width: largura, height: altura }}
      />
      <span className="hidden rounded-lg bg-white p-1.5 dark:inline-flex">
        <Image
          src={a.escuro}
          alt={alt}
          width={largura}
          height={altura}
          priority={prioridade}
          style={{ width: largura, height: altura }}
        />
      </span>
    </span>
  );
}
