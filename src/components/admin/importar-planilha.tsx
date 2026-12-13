"use client";

import { useRef, useState, useTransition } from "react";
import { FileSpreadsheet, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import type { PreviaPlanilha } from "@/app/(app)/admin/empresas/[id]/funcionarios/actions";
import { MODELO_CSV } from "@/lib/cadastro/funcionarios";
import { Button } from "@/components/ui/button";
import { FieldError, FieldHint } from "@/components/ui/field";

/** Lê o arquivo como UTF-8; se não for, como o padrão do Excel no Brasil (Windows-1252). */
async function lerArquivo(arquivo: File): Promise<string> {
  const bytes = await arquivo.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

/**
 * Importação em dois passos: primeiro mostra o que foi lido e o erro de cada linha,
 * e só grava quando a pessoa confirma. Quem confere e grava é o servidor.
 */
export function ImportarPlanilha({
  conferir,
  gravar,
}: {
  conferir: (texto: string) => Promise<PreviaPlanilha>;
  gravar: (texto: string) => Promise<{ ok: true; incluidos: number } | { ok: false; erro: string }>;
}) {
  const [texto, setTexto] = useState("");
  const [arquivo, setArquivo] = useState("");
  const [previa, setPrevia] = useState<PreviaPlanilha | null>(null);
  const [erro, setErro] = useState("");
  const [pendente, iniciar] = useTransition();
  const entrada = useRef<HTMLInputElement>(null);

  function limpar() {
    setTexto("");
    setArquivo("");
    setPrevia(null);
    setErro("");
    if (entrada.current) entrada.current.value = "";
  }

  function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const escolhido = e.target.files?.[0];
    if (!escolhido) return;
    setErro("");
    setPrevia(null);
    if (escolhido.size > 900_000) {
      setErro("Arquivo grande demais. Divida a planilha em partes.");
      return;
    }
    iniciar(async () => {
      const lido = await lerArquivo(escolhido);
      setTexto(lido);
      setArquivo(escolhido.name);
      setPrevia(await conferir(lido));
    });
  }

  function confirmar() {
    iniciar(async () => {
      const r = await gravar(texto);
      if (!r.ok) {
        setErro(r.erro);
        return;
      }
      toast.success(r.incluidos === 1 ? "1 funcionário incluído." : `${r.incluidos} funcionários incluídos.`);
      limpar();
    });
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="pressable inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-4 font-semibold shadow-sm hover:bg-surface-sunken has-focus-visible:outline-3 has-focus-visible:outline-primary/35">
          <FileSpreadsheet aria-hidden className="size-5" strokeWidth={1.75} />
          {arquivo ? "Trocar arquivo" : "Escolher arquivo CSV"}
          <input ref={entrada} type="file" accept=".csv,text/csv,text/plain" className="sr-only" onChange={escolher} disabled={pendente} />
        </label>
        <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(MODELO_CSV)}`} download="modelo-funcionarios.csv" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          Baixar modelo
        </a>
      </div>
      <FieldHint>
        Colunas: nome, CPF, nascimento, setor, função e admissão. No Excel, use &quot;Salvar como&quot; e escolha CSV. Nada é gravado antes de você conferir.
      </FieldHint>

      {pendente && !previa ? <p className="text-sm text-muted" role="status">Conferindo a planilha…</p> : null}
      {erro ? <FieldError>{erro}</FieldError> : null}
      {previa?.erroGeral ? <FieldError>{previa.erroGeral}</FieldError> : null}

      {previa && !previa.erroGeral ? (
        <div className="entra grid gap-4 rounded-xl bg-surface-sunken p-4" role="status">
          <p className="font-semibold">{arquivo}</p>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Linhas lidas", previa.total],
              ["Prontos para gravar", previa.novos],
              ["Já cadastrados", previa.jaCadastrados],
              ["Com erro", previa.erros.length],
            ].map(([rotulo, valor]) => (
              <div key={rotulo}>
                <dt className="text-sm text-muted">{rotulo}</dt>
                <dd className="font-display text-2xl font-extrabold tabular">{valor}</dd>
              </div>
            ))}
          </dl>

          {previa.erros.length > 0 ? (
            <div className="grid gap-2">
              <p className="flex items-center gap-2 text-sm font-semibold text-warning-text">
                <TriangleAlert aria-hidden className="size-4" strokeWidth={2} />
                Estas linhas não serão gravadas. Corrija na planilha e envie de novo.
              </p>
              <ul className="grid max-h-64 gap-1.5 overflow-y-auto text-sm">
                {previa.erros.map((e) => (
                  <li key={e.linha} className="rounded-lg bg-surface p-2.5">
                    <span className="font-semibold">Linha {e.linha}</span> <span className="text-muted">({e.nome})</span>: {e.mensagens.join(" ")}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {previa.amostra.length > 0 ? (
            <p className="text-sm text-muted">
              Primeiros da lista: {previa.amostra.map((a) => `${a.nome} (${a.setor})`).join(", ")}
              {previa.novos > previa.amostra.length ? "…" : "."}
            </p>
          ) : null}

          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={limpar} disabled={pendente}>
              Cancelar
            </Button>
            <Button type="button" size="sm" onClick={confirmar} carregando={pendente} disabled={previa.novos === 0}>
              {previa.novos === 0 ? "Nada para gravar" : previa.novos === 1 ? "Gravar 1 funcionário" : `Gravar ${previa.novos} funcionários`}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
