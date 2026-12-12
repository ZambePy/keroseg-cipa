"use client";

import { useState, type CSSProperties } from "react";
import type { LinhaAndamento, ParticipacaoPorSetor } from "@/lib/dados/tipos";
import { cn } from "@/lib/utils";
import { Bloco } from "@/components/shell/bloco";
import { SPAN } from "./grade";
import { ListaAndamento } from "./lista-andamento";
import { PorSetor } from "./por-setor";

/*
 * Setores e lista de funcionários, ligados: tocar num setor filtra a lista.
 * Os setores com mais gente faltando aparecem primeiro, que é onde o RH precisa agir.
 */
export function AndamentoInterativo({
  linhas,
  porSetor,
  style,
}: {
  linhas: LinhaAndamento[];
  porSetor: ParticipacaoPorSetor[];
  className?: string;
  style?: CSSProperties;
}) {
  const [setor, setSetor] = useState("");
  const ordenados = [...porSetor].sort((a, b) => b.total - b.votaram - (a.total - a.votaram) || a.setor.localeCompare(b.setor, "pt-BR"));
  const i = Number((style as Record<string, unknown> | undefined)?.["--i"] ?? 0);

  return (
    <>
      <Bloco titulo="Por setor" className={cn(SPAN.terco, "entra")} style={{ "--i": i } as CSSProperties}>
        <PorSetor setores={ordenados} selecionado={setor} onSelecionar={setSetor} />
        <p className="mt-auto pt-4 text-sm text-muted">Toque num setor para ver só as pessoas dele.</p>
      </Bloco>
      <Bloco titulo="Funcionários" className={cn(SPAN.doisTercos, "entra")} style={{ "--i": i + 1 } as CSSProperties}>
        <ListaAndamento linhas={linhas} setores={porSetor.map((s) => s.setor)} setor={setor} onSetor={setSetor} />
      </Bloco>
    </>
  );
}
