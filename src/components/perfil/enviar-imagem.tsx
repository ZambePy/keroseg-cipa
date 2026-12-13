"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImageUp, Trash2 } from "lucide-react";
import type { EstadoImagem } from "@/app/(app)/imagens-acoes";
import { cn, iniciais } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const LADO = 512;

/*
 * Reduz a imagem antes de enviar, para o arquivo ficar leve (o lado maior fica com 512 px).
 * "cobrir" corta as sobras num quadrado (foto de pessoa); "conter" guarda a imagem inteira,
 * na proporção dela, sobre branco e com uma margem pequena (logo).
 */
async function preparar(arquivo: File, modo: "cobrir" | "conter"): Promise<Blob | null> {
  const origem = await createImageBitmap(arquivo);
  const tela = document.createElement("canvas");
  const escala = LADO / Math.max(origem.width, origem.height);
  const w = Math.max(1, Math.round(origem.width * escala));
  const h = Math.max(1, Math.round(origem.height * escala));
  const margem = modo === "conter" ? Math.round(Math.min(w, h) * 0.08) : 0;
  tela.width = modo === "cobrir" ? LADO : w + margem * 2;
  tela.height = modo === "cobrir" ? LADO : h + margem * 2;
  const ctx = tela.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, tela.width, tela.height);
  ctx.imageSmoothingQuality = "high";
  if (modo === "cobrir") {
    const lado = Math.min(origem.width, origem.height);
    ctx.drawImage(origem, (origem.width - lado) / 2, (origem.height - lado) / 2, lado, lado, 0, 0, LADO, LADO);
  } else {
    ctx.drawImage(origem, margem, margem, w, h);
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
          "grid h-20 shrink-0 place-items-center overflow-hidden",
          redonda ? "w-20 rounded-full" : atual ? "max-w-56 rounded-2xl" : "w-20 rounded-2xl",
          atual ? "bg-white" : "bg-brand font-display text-xl font-bold text-brand-foreground",
          pendente && "opacity-60",
        )}
      >
        {atual ? (
          // eslint-disable-next-line @next/next/no-img-element -- imagem pequena, já reduzida no envio, servida pelo Storage
          <img src={atual} alt={nome === "logo" ? `Logo de ${de}` : `Foto de ${de}`} className={redonda ? "size-full object-cover" : "h-full w-auto max-w-full object-contain"} />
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
        <p className="text-sm text-muted">{modo === "conter" ? "PNG, JPG ou WEBP. A logo entra inteira, na proporção dela." : "PNG, JPG ou WEBP. A foto é cortada num quadrado."}</p>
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
