"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImageUp, Trash2 } from "lucide-react";
import type { EstadoImagem } from "@/app/(app)/imagens-acoes";
import { cn, iniciais } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const LADO = 512;

/*
 * Reduz a imagem para um quadrado de 512 px antes de enviar, para o arquivo ficar leve.
 * "cobrir" corta as sobras (foto de pessoa); "conter" encaixa a imagem inteira sobre branco (logo).
 */
async function preparar(arquivo: File, modo: "cobrir" | "conter"): Promise<Blob | null> {
  const origem = await createImageBitmap(arquivo);
  const tela = document.createElement("canvas");
  tela.width = LADO;
  tela.height = LADO;
  const ctx = tela.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, LADO, LADO);
  ctx.imageSmoothingQuality = "high";
  if (modo === "cobrir") {
    const lado = Math.min(origem.width, origem.height);
    ctx.drawImage(origem, (origem.width - lado) / 2, (origem.height - lado) / 2, lado, lado, 0, 0, LADO, LADO);
  } else {
    const escala = Math.min(LADO / origem.width, LADO / origem.height) * 0.86;
    const w = origem.width * escala;
    const h = origem.height * escala;
    ctx.drawImage(origem, (LADO - w) / 2, (LADO - h) / 2, w, h);
  }
  origem.close();
  const blob = (tipo: string) => new Promise<Blob | null>((resolver) => tela.toBlob(resolver, tipo, 0.9));
  const webp = await blob("image/webp");
  // Navegador que não gera WEBP devolve PNG mesmo pedindo WEBP: o servidor aceita os dois.
  return webp ?? (await blob("image/png"));
}

export interface EnviarImagemProps {
  /** O que a imagem é, para os rótulos: "logo" ou "foto". */
  nome: "logo" | "foto";
  /** Nome da empresa ou da pessoa, para as iniciais de quando não há imagem. */
  de: string;
  atual?: string | null;
  modo: "cobrir" | "conter";
  enviar: (dados: FormData) => Promise<EstadoImagem>;
  remover: () => Promise<EstadoImagem>;
  className?: string;
}

/** Escolher, trocar e remover uma imagem (logo da empresa ou foto do perfil). */
export function EnviarImagem({ nome, de, atual, modo, enviar, remover, className }: EnviarImagemProps) {
  const campo = useRef<HTMLInputElement>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();
  const router = useRouter();
  const redonda = modo === "cobrir";

  function concluir(r: EstadoImagem) {
    setErro(r.ok ? null : (r.erro ?? "Não deu certo. Tente de novo."));
    if (r.ok) router.refresh();
  }

  function aoEscolher(arquivo: File | undefined) {
    if (!arquivo) return;
    setErro(null);
    iniciar(async () => {
      let pronta: Blob | null = null;
      try {
        pronta = await preparar(arquivo, modo);
      } catch {
        pronta = null;
      }
      if (!pronta) {
        setErro("Não consegui abrir esse arquivo. Use uma imagem PNG, JPG ou WEBP.");
        return;
      }
      const dados = new FormData();
      dados.set("imagem", pronta, `${nome}.webp`);
      concluir(await enviar(dados));
    });
    if (campo.current) campo.current.value = "";
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-4", className)}>
      <span
        className={cn(
          "grid size-20 shrink-0 place-items-center overflow-hidden",
          redonda ? "rounded-full" : "rounded-2xl",
          atual ? "bg-white" : "bg-brand font-display text-xl font-bold text-brand-foreground",
          pendente && "opacity-60",
        )}
      >
        {atual ? (
          // eslint-disable-next-line @next/next/no-img-element -- imagem pequena, já reduzida no envio, servida pelo Storage
          <img src={atual} alt={nome === "logo" ? `Logo de ${de}` : `Foto de ${de}`} width={160} height={160} className={cn("size-full", redonda ? "object-cover" : "object-contain")} />
        ) : (
          <span aria-hidden>{iniciais(de)}</span>
        )}
      </span>

      <div className="grid min-w-0 gap-2">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" size="sm" disabled={pendente} onClick={() => campo.current?.click()}>
            <ImageUp aria-hidden strokeWidth={1.75} />
            {pendente ? "Enviando…" : atual ? `Trocar ${nome}` : `Enviar ${nome}`}
          </Button>
          {atual ? (
            <Button type="button" variant="ghost" size="sm" disabled={pendente} onClick={() => iniciar(async () => concluir(await remover()))}>
              <Trash2 aria-hidden strokeWidth={1.75} />
              Remover
            </Button>
          ) : null}
        </div>
        <p className="text-sm text-muted">{modo === "conter" ? "PNG, JPG ou WEBP. A logo inteira é encaixada num quadrado." : "PNG, JPG ou WEBP. A foto é cortada num quadrado."}</p>
        <p role="alert" className={cn("text-sm font-semibold text-danger", !erro && "hidden")}>
          {erro}
        </p>
      </div>

      <input
        ref={campo}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-label={`Arquivo da ${nome}`}
        onChange={(e) => aoEscolher(e.target.files?.[0])}
      />
    </div>
  );
}
