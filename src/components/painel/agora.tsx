"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { m } from "motion/react";
import type { StatusEleicao } from "@/lib/eleicao";
import { cn } from "@/lib/utils";
import { SAIDA_SUAVE } from "@/components/site/movimento";
import { BotaoCopiar } from "./botao-copiar";

/*
 * "O que fazer agora": uma frase e uma ação, escolhidas pelo momento da eleição.
 * É o bloco azul da tela, o único com botão de ação principal.
 */
export interface AgoraProps {
  estado: StatusEleicao;
  faltam: number;
  /** "em 1 dia", "há 3 dias": já formatado no servidor. */
  quando: string;
  prazo: string;
  lembrete: string;
  className?: string;
}

export function Agora({ estado, faltam, quando, prazo, lembrete, className }: AgoraProps) {
  const texto =
    estado === "agendada"
      ? { titulo: `A votação abre ${quando}.`, apoio: "Avise a equipe antes: mande o link no grupo e cole o QR code no mural." }
      : estado === "encerrada"
        ? { titulo: "Votação encerrada. O resultado já saiu.", apoio: "Confira os eleitos e siga para a ata e a posse." }
        : faltam === 0
          ? { titulo: "Todo mundo já votou.", apoio: `O resultado sai quando o prazo acabar, ${quando}.` }
          : {
              titulo: `${faltam === 1 ? "Falta 1 pessoa" : `Faltam ${faltam} pessoas`} votar.`,
              apoio: `A votação encerra ${quando}. Mande um lembrete no grupo da empresa.`,
            };

  const botaoClaro = "bg-white text-[#0b1f3f] hover:bg-white/90";

  return (
    <m.section
      aria-label="O que fazer agora"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: SAIDA_SUAVE, delay: 0.1 }}
      className={cn("flex min-w-0 flex-col rounded-2xl bg-kero-azul p-5 text-white shadow-card sm:p-7", className)}
    >
      <p className="text-sm font-semibold text-white/75">O que fazer agora</p>
      <h2 className="mt-2 font-display text-2xl leading-tight font-extrabold text-balance sm:text-[28px]">{texto.titulo}</h2>
      <p className="mt-2 text-base text-white/85">{texto.apoio}</p>
      <p className="mt-4 text-sm text-white/70 tabular">{prazo}</p>

      <div className="mt-auto flex flex-wrap gap-2 pt-6">
        {estado === "aberta" && faltam > 0 ? (
          <>
            <BotaoCopiar texto={lembrete} rotulo="Copiar lembrete" aviso="Lembrete copiado. Cole no grupo da empresa." className={botaoClaro} />
            <Link href="#funcionarios" className="pressable inline-flex h-11 items-center gap-2 rounded-lg px-3 text-base font-semibold text-white hover:bg-white/12">
              Ver quem falta <ArrowRight aria-hidden className="size-4" strokeWidth={2} />
            </Link>
          </>
        ) : estado === "encerrada" ? (
          <>
            <Link href="/painel/resultado" className={cn("pressable inline-flex h-11 items-center gap-2 rounded-lg px-4 text-base font-semibold", botaoClaro)}>
              Ver o resultado <ArrowRight aria-hidden className="size-4" strokeWidth={2} />
            </Link>
            <Link href="/painel/etapas" className="pressable inline-flex h-11 items-center rounded-lg px-3 text-base font-semibold text-white hover:bg-white/12">
              Ata e posse
            </Link>
          </>
        ) : (
          <Link href="/painel/divulgacao" className={cn("pressable inline-flex h-11 items-center gap-2 rounded-lg px-4 text-base font-semibold", botaoClaro)}>
            {estado === "agendada" ? "Preparar a divulgação" : "Abrir a divulgação"} <ArrowRight aria-hidden className="size-4" strokeWidth={2} />
          </Link>
        )}
      </div>
    </m.section>
  );
}
