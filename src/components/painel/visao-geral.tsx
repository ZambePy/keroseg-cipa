"use client";

import { useState } from "react";
import { m } from "motion/react";
import type { LinhaAndamento } from "@/lib/dados/tipos";
import type { StatusEleicao } from "@/lib/eleicao";
import { Bloco } from "@/components/shell/bloco";
import { SAIDA_SUAVE } from "@/components/site/movimento";
import { Agora, type AgoraProps } from "./agora";
import { ListaAndamento } from "./lista-andamento";
import { QuadroPresenca } from "./quadro-presenca";

/* Visão geral do painel da empresa: o quadro de presença e a lista dividem o filtro de setor. */
export function VisaoGeral({
  linhas,
  setores,
  estado,
  bloqueiosHoje,
  agora,
}: {
  linhas: LinhaAndamento[];
  setores: string[];
  estado: StatusEleicao;
  bloqueiosHoje: number;
  agora: Omit<AgoraProps, "estado" | "faltam" | "className">;
}) {
  const [setor, setSetor] = useState("");
  const faltam = linhas.filter((l) => !l.votouEm).length;

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-12">
        <QuadroPresenca linhas={linhas} estado={estado} bloqueiosHoje={bloqueiosHoje} setor={setor} onSetor={setSetor} className="xl:col-span-8" />
        <Agora estado={estado} faltam={faltam} {...agora} className="order-first xl:order-none xl:col-span-4" />
      </div>
      <m.div
        id="funcionarios"
        className="scroll-mt-6"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: SAIDA_SUAVE, delay: 0.2 }}
      >
        <Bloco titulo="Funcionários">
          <ListaAndamento linhas={linhas} setores={setores} setor={setor} onSetor={setSetor} />
        </Bloco>
      </m.div>
    </>
  );
}
