"use client";

import { useState } from "react";
import { ArrowRight, Lock, RotateCcw } from "lucide-react";
import { cn, iniciais, primeiroNome } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { RadioGroup } from "@/components/ui/radio-group";
import { CheckAnimado } from "@/components/check-animado";
import { OpcaoVoto } from "@/components/opcao-voto";
import { Logo } from "@/components/marca/logo";

/*
 * A votação de verdade, dentro de um celular, na página inicial.
 * Mesmos componentes da tela /v/[token]; só não grava nada.
 * É o "produto mostrando o próprio produto", no lugar de uma ilustração.
 */
const CANDIDATOS = [
  { id: "c0", apelido: "Cacheta", nome: "Sérgio Aparecido Lima", setor: "Produção" },
  { id: "c1", apelido: "Cida", nome: "Maria Aparecida Santos", setor: "Administrativo" },
  { id: "c2", apelido: "Digão", nome: "Rodrigo Alves Pereira", setor: "Manutenção" },
] as const;

const NOME = "Josias Ferreira Nunes";
type Passo = "cedula" | "confirmar" | "registrado";

export function CelularDemo({ className }: { className?: string }) {
  const [escolha, setEscolha] = useState("");
  const [passo, setPasso] = useState<Passo>("cedula");
  const candidato = CANDIDATOS.find((c) => c.id === escolha);

  function reiniciar() {
    setEscolha("");
    setPasso("cedula");
  }

  return (
    <div className={cn("relative mx-auto w-[300px] sm:w-[330px]", className)}>
      {/* Aro do celular */}
      <div className="rounded-[2.6rem] bg-brand p-[9px] shadow-dialog">
        <div className="relative h-[620px] overflow-hidden rounded-[2.1rem] bg-background">
          <div aria-hidden className="absolute top-2.5 left-1/2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-brand" />

          <div className="flex h-full flex-col px-4 pt-11 pb-4">
            <div className="flex items-center justify-between">
              <Logo altura={18} />
              <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">Votação aberta</span>
            </div>
            <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-surface p-2.5 shadow-card">
              <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-brand font-display text-[11px] font-bold text-brand-foreground">
                MB
              </span>
              <span className="grid leading-tight">
                <span className="text-[13px] font-bold">Metalúrgica Boa Vista</span>
                <span className="text-[11px] text-muted">Eleição da CIPA</span>
              </span>
            </div>

            <div className="mt-4 flex-1 overflow-hidden">
              {passo === "cedula" ? (
                <div key="cedula" className="entra grid gap-3">
                  <p className="font-display text-lg font-bold leading-tight">Olá, {primeiroNome(NOME)}. Escolha seu candidato.</p>
                  <RadioGroup value={escolha} onValueChange={setEscolha} aria-label="Candidatos (demonstração)" className="gap-2 [&_[data-slot=radio-group-item]]:min-h-[62px] [&_[data-slot=radio-group-item]]:gap-3 [&_[data-slot=radio-group-item]]:rounded-xl [&_[data-slot=radio-group-item]]:p-3">
                    {CANDIDATOS.map((c) => (
                      <OpcaoVoto key={c.id} tipo="candidato" valor={c.id} apelido={c.apelido} nome={c.nome} setor={c.setor} compacto />
                    ))}
                    <OpcaoVoto tipo="branco" valor="branco" compacto />
                  </RadioGroup>
                </div>
              ) : null}

              {passo === "confirmar" ? (
                <div key="confirmar" className="entra grid gap-3">
                  <p className="font-display text-lg font-bold leading-tight">Confirme seu voto</p>
                  <p className="text-sm text-muted">Depois de confirmar, não dá para mudar.</p>
                  <div className="grid justify-items-center gap-2 rounded-xl bg-surface px-4 py-6 text-center shadow-card">
                    <span aria-hidden className="grid size-12 place-items-center rounded-full bg-primary font-display text-base font-bold text-primary-foreground">
                      {candidato ? iniciais(candidato.nome) : "–"}
                    </span>
                    <p className="font-display text-2xl font-bold">{candidato?.apelido ?? "Voto em branco"}</p>
                    {candidato ? <p className="text-sm text-muted">{candidato.nome}</p> : null}
                  </div>
                </div>
              ) : null}

              {passo === "registrado" ? (
                <div key="registrado" className="entra grid justify-items-center gap-3 pt-6 text-center">
                  <CheckAnimado className="size-16 [&_svg]:size-8" />
                  <p className="font-display text-lg font-bold leading-tight">Pronto, seu voto foi registrado.</p>
                  <p className="rounded-lg bg-surface-sunken px-3 py-1.5 text-sm font-semibold tracking-wider tabular">CIPA-7F3A9C21</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    <Lock aria-hidden className="size-3.5" strokeWidth={1.75} /> Mostra que você votou, não em quem.
                  </p>
                </div>
              ) : null}
            </div>

            <div className="grid gap-2 pt-3">
              {passo === "cedula" ? (
                <Button size="lg" block disabled={!escolha} onClick={() => setPasso("confirmar")}>
                  Continuar <ArrowRight aria-hidden strokeWidth={2} />
                </Button>
              ) : passo === "confirmar" ? (
                <>
                  <Button variant="confirm" size="lg" block onClick={() => setPasso("registrado")}>
                    Confirmar voto
                  </Button>
                  <Button variant="ghost" size="sm" block onClick={() => setPasso("cedula")}>
                    Voltar
                  </Button>
                </>
              ) : (
                <Button variant="secondary" size="lg" block onClick={reiniciar}>
                  <RotateCcw aria-hidden strokeWidth={1.75} /> Ver de novo
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
