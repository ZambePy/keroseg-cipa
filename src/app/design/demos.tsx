"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ArrowRight, Copy, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldHint } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio-group";
import { CampoMascarado } from "@/components/campo-mascarado";
import { CheckAnimado } from "@/components/check-animado";
import { OpcaoVoto } from "@/components/opcao-voto";
import { PainelParticipacao } from "@/components/painel-participacao";
import { cpfValido } from "@/lib/documentos";
import { dataBrParaIso } from "@/lib/datas";

/* Demonstrações interativas da página /design. Dados de exemplo do protótipo. */

const CANDIDATOS = [
  { valor: "c0", apelido: "Cacheta", nome: "Sérgio Aparecido Lima", setor: "Produção" },
  { valor: "c1", apelido: "Cida", nome: "Maria Aparecida Santos", setor: "Administrativo" },
  { valor: "c2", apelido: "Digão", nome: "Rodrigo Alves Pereira", setor: "Manutenção" },
] as const;

export function DemoEntrada() {
  const [erros, setErros] = useState<{ cpf?: string; nasc?: string; geral?: string }>({});
  const [enviando, setEnviando] = useState(false);

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const cpf = String(dados.get("cpf") ?? "");
    const nasc = String(dados.get("nasc") ?? "");
    const novos: typeof erros = {};
    if (!cpfValido(cpf)) novos.cpf = "Digite os 11 números do CPF.";
    if (!dataBrParaIso(nasc)) novos.nasc = "Use o formato dd/mm/aaaa.";
    setErros(novos);
    if (Object.keys(novos).length) return;
    setEnviando(true);
    // Simulação: no sistema real, a Server Action chama iniciar_votacao no banco.
    setTimeout(() => {
      setEnviando(false);
      setErros({ geral: "CPF ou data de nascimento não conferem." });
    }, 900);
  }

  return (
    <form onSubmit={enviar} noValidate className="grid gap-5">
      <Field>
        <Label htmlFor="demo-cpf">CPF</Label>
        <CampoMascarado
          id="demo-cpf"
          name="cpf"
          mascara="cpf"
          aria-invalid={erros.cpf ? true : undefined}
          aria-describedby="demo-cpf-erro"
        />
        <FieldError id="demo-cpf-erro">{erros.cpf}</FieldError>
      </Field>
      <Field>
        <Label htmlFor="demo-nasc">Data de nascimento</Label>
        <CampoMascarado
          id="demo-nasc"
          name="nasc"
          mascara="data"
          aria-invalid={erros.nasc ? true : undefined}
          aria-describedby="demo-nasc-dica demo-nasc-erro"
        />
        <FieldHint id="demo-nasc-dica">Dia, mês e ano, só números.</FieldHint>
        <FieldError id="demo-nasc-erro">{erros.nasc}</FieldError>
      </Field>
      <FieldError className="-mt-1">{erros.geral}</FieldError>
      <Button type="submit" size="lg" block carregando={enviando}>
        {enviando ? "Conferindo…" : "Entrar"}
      </Button>
      <p className="text-sm text-muted">
        Teste com o CPF <span className="tabular">529.982.247-25</span> e qualquer data válida: mostra o erro
        genérico do plano.
      </p>
    </form>
  );
}

export function DemoCedula() {
  const [escolha, setEscolha] = useState<string>("");
  return (
    <div className="grid gap-4">
      <RadioGroup value={escolha} onValueChange={setEscolha} aria-label="Candidatos">
        {CANDIDATOS.map((c) => (
          <OpcaoVoto key={c.valor} tipo="candidato" {...c} />
        ))}
        <OpcaoVoto tipo="branco" valor="branco" />
      </RadioGroup>
      <Button size="xl" block disabled={!escolha}>
        Continuar
        <ArrowRight aria-hidden strokeWidth={2} />
      </Button>
    </div>
  );
}

export function DemoBotoes() {
  const [carregando, setCarregando] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        carregando={carregando}
        onClick={() => {
          setCarregando(true);
          setTimeout(() => setCarregando(false), 1500);
        }}
      >
        {carregando ? "Salvando…" : "Clique para carregar"}
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast.success("Link copiado.", { description: "Cole no grupo da empresa." })}
      >
        <Copy aria-hidden strokeWidth={1.75} />
        Mostrar aviso
      </Button>
    </div>
  );
}

export function DemoParticipacao() {
  const [chave, setChave] = useState(0);
  return (
    <div className="grid gap-3">
      <PainelParticipacao key={chave} votaram={6} total={14} />
      <Button variant="ghost" size="sm" className="justify-self-start" onClick={() => setChave((k) => k + 1)}>
        <RotateCcw aria-hidden strokeWidth={1.75} />
        Repetir contagem
      </Button>
    </div>
  );
}

export function DemoFechamento() {
  const [chave, setChave] = useState(0);
  return (
    <div className="grid justify-items-center gap-3 text-center">
      <CheckAnimado key={chave} />
      <h3 className="mt-2 text-2xl font-bold">Pronto, seu voto foi registrado.</h3>
      <p className="text-base text-muted">Seu voto é secreto. O comprovante mostra que você votou, não em quem.</p>
      <p className="rounded-lg bg-surface-sunken px-4 py-2 text-lg font-semibold tracking-wider tabular">
        CIPA-7F3A9C21
      </p>
      <Button variant="ghost" size="sm" className="mt-2" onClick={() => setChave((k) => k + 1)}>
        <RotateCcw aria-hidden strokeWidth={1.75} />
        Repetir animação
      </Button>
    </div>
  );
}
