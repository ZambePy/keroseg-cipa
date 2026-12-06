"use client";

import { useActionState, useState } from "react";
import { ArrowLeft, ArrowRight, Copy } from "lucide-react";
import { toast } from "sonner";
import type { SessaoVoto } from "@/lib/dados/tipos";
import { dataHoraCurta } from "@/lib/formatar";
import { cn, iniciais, primeiroNome } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { RadioGroup } from "@/components/ui/radio-group";
import { CheckAnimado } from "@/components/check-animado";
import { OpcaoVoto } from "@/components/opcao-voto";
import { FaixaDiagonal } from "@/components/marca/faixa-diagonal";
import type { EstadoVoto } from "@/app/(publico)/v/[token]/actions";
import { MENSAGEM_ERRO } from "@/lib/mensagens";

/*
 * Passos 2, 3 e 4: cédula → confirmação → voto registrado.
 * Cada passo entra com um deslize curto (CSS `entra`). O botão principal fica
 * fixo no rodapé do celular, respeitando a área segura.
 */
export interface CedulaProps {
  sessao: SessaoVoto;
  fim: string;
  acaoVotar: (anterior: EstadoVoto, dados: FormData) => Promise<EstadoVoto>;
  acaoSair: () => Promise<void>;
}

type Passo = "cedula" | "confirmar";

export function Cedula({ sessao, fim, acaoVotar, acaoSair }: CedulaProps) {
  const [escolha, setEscolha] = useState<string>("");
  const [passo, setPasso] = useState<Passo>("cedula");
  const [estado, votar, pendente] = useActionState(acaoVotar, {});

  const candidato = sessao.candidatos.find((c) => c.id === escolha);
  const branco = escolha === "branco";

  if (estado.comprovante) {
    return <VotoRegistrado nome={sessao.nome} comprovante={estado.comprovante} fim={fim} />;
  }

  return (
    <div className="grid gap-5">
      <Passos atual={passo === "cedula" ? 2 : 3} />

      {passo === "cedula" ? (
        <section key="cedula" className="entra grid gap-5">
          <div className="grid gap-1">
            <h1 className="font-display text-2xl font-bold">Olá, {primeiroNome(sessao.nome)}. Escolha seu candidato.</h1>
            <p className="text-base text-muted">Você só pode votar uma vez.</p>
          </div>
          <RadioGroup value={escolha} onValueChange={setEscolha} aria-label="Candidatos">
            {sessao.candidatos.map((c) => (
              <OpcaoVoto key={c.id} tipo="candidato" valor={c.id} apelido={c.apelido} nome={c.nome} setor={c.setor} />
            ))}
            <OpcaoVoto tipo="branco" valor="branco" />
          </RadioGroup>
          <div className="sticky bottom-0 -mx-4 grid gap-2 bg-background/90 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-sm sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:backdrop-blur-none">
            <Button size="xl" block disabled={!escolha} onClick={() => setPasso("confirmar")}>
              Continuar
              <ArrowRight aria-hidden strokeWidth={2} />
            </Button>
            <form action={acaoSair}>
              <Button type="submit" variant="ghost" block>
                Cancelar
              </Button>
            </form>
          </div>
        </section>
      ) : (
        <section key="confirmar" className="entra grid gap-5">
          <div className="grid gap-1">
            <h1 className="font-display text-2xl font-bold">Confirme seu voto</h1>
            <p className="text-base text-muted">Depois de confirmar, não dá para mudar.</p>
          </div>

          <div className="grid justify-items-center gap-3 rounded-2xl bg-surface px-6 py-8 text-center shadow-card dark:ring-1 dark:ring-border">
            {candidato ? (
              <>
                <span aria-hidden className="grid size-16 place-items-center rounded-full bg-primary font-display text-xl font-bold text-primary-foreground">
                  {iniciais(candidato.nome)}
                </span>
                <p className="font-display text-3xl font-bold">{candidato.apelido}</p>
                <p className="text-base text-muted">
                  {candidato.nome} · {candidato.setor}
                </p>
              </>
            ) : (
              <>
                <span aria-hidden className="grid size-16 place-items-center rounded-full border-2 border-dashed border-input text-2xl text-muted">
                  –
                </span>
                <p className="font-display text-3xl font-bold">Voto em branco</p>
                <p className="text-base text-muted">Nenhum candidato escolhido</p>
              </>
            )}
          </div>

          <form action={votar} className="grid gap-2">
            <input type="hidden" name="escolha" value={branco ? "branco" : escolha} />
            {estado.erro ? <FieldError>{MENSAGEM_ERRO[estado.erro]}</FieldError> : null}
            <Button type="submit" variant="confirm" size="xl" block carregando={pendente}>
              {pendente ? "Registrando…" : "Confirmar voto"}
            </Button>
            <Button type="button" variant="ghost" block onClick={() => setPasso("cedula")} disabled={pendente}>
              <ArrowLeft aria-hidden strokeWidth={2} />
              Voltar
            </Button>
          </form>
        </section>
      )}
    </div>
  );
}

function Passos({ atual }: { atual: 1 | 2 | 3 }) {
  return (
    <ol className="flex gap-1.5" aria-label={`Passo ${atual} de 3`}>
      {[1, 2, 3].map((n) => (
        <li key={n} aria-current={n === atual ? "step" : undefined} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-300", n <= atual ? "bg-primary" : "bg-border")} />
      ))}
    </ol>
  );
}

function VotoRegistrado({ nome, comprovante, fim }: { nome: string; comprovante: string; fim: string }) {
  async function copiar() {
    try {
      await navigator.clipboard.writeText(comprovante);
      toast.success("Comprovante copiado.");
    } catch {
      toast.error("Não foi possível copiar. Anote o código.");
    }
  }

  return (
    <section className="entra relative grid justify-items-center gap-4 overflow-hidden rounded-2xl bg-surface px-6 pt-14 pb-8 text-center shadow-card dark:ring-1 dark:ring-border" aria-live="polite">
      <FaixaDiagonal className="absolute top-0 left-0" />
      <CheckAnimado />
      <div className="grid gap-2">
        <h1 className="font-display text-2xl font-bold">Pronto, {primeiroNome(nome)}. Seu voto foi registrado.</h1>
        <p className="text-base text-muted">Guarde o comprovante. Ele mostra que você votou, não em quem.</p>
      </div>
      <button
        type="button"
        onClick={copiar}
        className="pressable inline-flex items-center gap-3 rounded-lg bg-surface-sunken px-4 py-3 text-lg font-semibold tracking-wider tabular hover:bg-border/60"
        aria-label={`Comprovante ${comprovante}. Copiar`}
      >
        {comprovante}
        <Copy aria-hidden className="size-4 text-muted" strokeWidth={1.75} />
      </button>
      <p className="max-w-[36ch] text-sm text-muted">O resultado aparece neste mesmo link depois de {dataHoraCurta(fim)}.</p>
    </section>
  );
}
