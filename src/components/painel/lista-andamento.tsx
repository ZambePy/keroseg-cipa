"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Copy, Search } from "lucide-react";
import { toast } from "sonner";
import type { LinhaAndamento } from "@/lib/dados/tipos";
import { diaMes } from "@/lib/formatar";
import { cn, iniciais } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EstadoVazio } from "@/components/estados";
import { Pilulas } from "@/components/shell/pilulas";

/*
 * Lista de quem votou e quem falta. Pílulas de filtro, busca por nome,
 * filtro por setor e "Copiar lista de quem falta". Tabela no desktop, cartões no celular.
 * Nunca mostra em quem a pessoa votou: esse dado não existe aqui.
 */
type Filtro = "faltam" | "votaram" | "todos";

export interface ListaAndamentoProps {
  linhas: LinhaAndamento[];
  setores: string[];
  /** Setor escolhido de fora (o bloco "Por setor" do painel). Sem isso, a lista guarda o próprio filtro. */
  setor?: string;
  onSetor?: (setor: string) => void;
}

export function ListaAndamento({ linhas, setores, setor: setorDeFora, onSetor }: ListaAndamentoProps) {
  const [filtro, setFiltro] = useState<Filtro>("faltam");
  const [busca, setBusca] = useState("");
  const [setorProprio, setSetorProprio] = useState("");
  const setor = setorDeFora ?? setorProprio;
  const setSetor = onSetor ?? setSetorProprio;
  const buscaAdiada = useDeferredValue(busca.trim().toLocaleLowerCase("pt-BR"));

  const faltam = linhas.filter((l) => !l.votouEm);
  const votaram = linhas.filter((l) => l.votouEm);

  const visiveis = useMemo(() => {
    const base = filtro === "faltam" ? faltam : filtro === "votaram" ? votaram : linhas;
    return base.filter((l) => (!setor || l.setor === setor) && (!buscaAdiada || l.nome.toLocaleLowerCase("pt-BR").includes(buscaAdiada)));
  }, [filtro, faltam, votaram, linhas, setor, buscaAdiada]);

  async function copiarFaltam() {
    const texto = faltam.map((l) => `${l.nome} (${l.setor})`).join("\n");
    try {
      await navigator.clipboard.writeText(texto || "Todo mundo já votou.");
      toast.success(`Lista copiada: ${faltam.length} ${faltam.length === 1 ? "pessoa falta" : "pessoas faltam"} votar.`);
    } catch {
      toast.error("Não foi possível copiar.");
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <Pilulas
          rotulo="Filtrar por situação"
          ativo={filtro}
          onChange={(v) => setFiltro(v as Filtro)}
          itens={[
            { valor: "faltam", rotulo: "Faltam votar", contador: faltam.length },
            { valor: "votaram", rotulo: "Já votaram", contador: votaram.length },
            { valor: "todos", rotulo: "Todos", contador: linhas.length },
          ]}
        />
        <Button variant="secondary" size="sm" onClick={copiarFaltam} className="sm:ml-auto">
          <Copy aria-hidden strokeWidth={1.75} />
          Copiar lista de quem falta
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" strokeWidth={1.75} />
          <Input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome" aria-label="Buscar por nome" className="h-11 pl-10" />
        </div>
        <select
          value={setor}
          onChange={(e) => setSetor(e.target.value)}
          aria-label="Filtrar por setor"
          className="h-11 rounded-lg border border-input bg-surface px-3 text-base text-foreground focus-visible:border-primary focus-visible:outline-3 focus-visible:outline-offset-0 focus-visible:outline-primary/35"
        >
          <option value="">Todos os setores</option>
          {setores.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {visiveis.length === 0 ? (
        <EstadoVazio
          titulo={filtro === "faltam" && !busca && !setor ? "Todo mundo já votou." : "Ninguém nesta lista."}
          descricao={filtro === "faltam" && !busca && !setor ? "Não falta ninguém." : "Tente outro nome ou outro setor."}
        />
      ) : (
        <>
          {/* Desktop: tabela */}
          <table className="hidden w-full border-collapse text-base md:table">
            <thead>
              <tr className="text-left text-sm text-muted">
                <th scope="col" className="pb-2 font-medium">Nome</th>
                <th scope="col" className="pb-2 font-medium">Setor</th>
                <th scope="col" className="pb-2 font-medium">Função</th>
                {filtro !== "faltam" ? <th scope="col" className="pb-2 text-right font-medium">Situação</th> : null}
              </tr>
            </thead>
            <tbody>
              {visiveis.map((l) => (
                <tr key={l.funcionarioId} className="border-t border-border">
                  <td className="py-3 pr-3">
                    <span className="flex items-center gap-3">
                      <Avatar nome={l.nome} votou={Boolean(l.votouEm)} />
                      <span className="font-semibold">{l.nome}</span>
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-muted">{l.setor}</td>
                  <td className="py-3 pr-3 text-muted">{l.funcao}</td>
                  {filtro !== "faltam" ? (
                    <td className="py-3 text-right">
                      <Situacao votouEm={l.votouEm} />
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>

          {/* Celular: cartões */}
          <ul className="grid gap-2 md:hidden">
            {visiveis.map((l) => (
              <li key={l.funcionarioId} className="flex items-center gap-3 rounded-xl bg-surface-sunken p-3">
                <Avatar nome={l.nome} votou={Boolean(l.votouEm)} />
                <div className="grid min-w-0 flex-1 gap-0.5 leading-tight">
                  <span className="font-semibold text-pretty">{l.nome}</span>
                  <span className="text-sm text-muted">
                    {l.setor} · {l.funcao}
                  </span>
                  {/* Em "Faltam votar" a situação é a mesma em todas as linhas: não repete. */}
                  {filtro !== "faltam" ? (
                    <span className="mt-1">
                      <Situacao votouEm={l.votouEm} />
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function Avatar({ nome, votou }: { nome: string; votou: boolean }) {
  return (
    <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-full font-display text-xs font-bold", votou ? "bg-success-soft text-success" : "bg-surface-sunken text-muted")}>
      {iniciais(nome)}
    </span>
  );
}

function Situacao({ votouEm }: { votouEm: string | null }) {
  return votouEm ? <Badge variant="success">Votou em {diaMes(votouEm)}</Badge> : <Badge>Ainda não votou</Badge>;
}
