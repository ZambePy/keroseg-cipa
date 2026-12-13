"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import type { EstadoFuncionario } from "@/app/(app)/admin/empresas/[id]/funcionarios/actions";
import type { CampoFuncionario } from "@/lib/cadastro/funcionarios";
import { mascararData } from "@/lib/datas";
import { mascararCpf } from "@/lib/documentos";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldHint } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Valores = Partial<Record<CampoFuncionario, string>>;

/**
 * Incluir ou editar um funcionário. Na edição o CPF não aparece: ele não é guardado e não muda.
 * `prefixo` deixa os ids únicos quando há vários formulários na mesma tela.
 */
export function FormularioFuncionario({
  acao,
  prefixo,
  inicial,
  editar = false,
}: {
  acao: (anterior: EstadoFuncionario, dados: FormData) => Promise<EstadoFuncionario>;
  prefixo: string;
  inicial?: Valores;
  editar?: boolean;
}) {
  const [estado, enviar, pendente] = useActionState(acao, {});
  const erros = estado.erros ?? {};
  const v: Valores = estado.valores ?? inicial ?? {};
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!estado.salvo) return;
    toast.success(editar ? "Funcionário atualizado." : "Funcionário incluído.");
    if (!editar) form.current?.reset();
  }, [estado.salvo, editar]);

  const campo = (nome: CampoFuncionario) => ({
    id: `${prefixo}-${nome}`,
    name: nome,
    "aria-invalid": erros[nome] ? (true as const) : undefined,
    "aria-describedby": `${prefixo}-${nome}-erro`,
    className: "h-11",
  });
  const mascara = (fn: (valor: string) => string) => (e: React.FormEvent<HTMLInputElement>) => {
    e.currentTarget.value = fn(e.currentTarget.value);
  };

  return (
    // A chave remonta os campos com o que foi digitado quando o servidor devolve erro.
    <form ref={form} action={enviar} noValidate className="grid gap-4" key={estado.valores ? JSON.stringify(estado.valores) : "inicial"}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field className={editar ? "sm:col-span-2" : undefined}>
          <Label htmlFor={`${prefixo}-nome`}>Nome completo</Label>
          <Input {...campo("nome")} defaultValue={v.nome} autoComplete="off" />
          <FieldError id={`${prefixo}-nome-erro`}>{erros.nome}</FieldError>
        </Field>
        {editar ? null : (
          <Field>
            <Label htmlFor={`${prefixo}-cpf`}>CPF</Label>
            <Input {...campo("cpf")} defaultValue={v.cpf} inputMode="numeric" placeholder="000.000.000-00" autoComplete="off" onInput={mascara(mascararCpf)} />
            <FieldError id={`${prefixo}-cpf-erro`}>{erros.cpf}</FieldError>
          </Field>
        )}
        <Field>
          <Label htmlFor={`${prefixo}-nascimento`}>Nascimento</Label>
          <Input {...campo("nascimento")} defaultValue={v.nascimento} inputMode="numeric" placeholder="dd/mm/aaaa" autoComplete="off" onInput={mascara(mascararData)} />
          <FieldError id={`${prefixo}-nascimento-erro`}>{erros.nascimento}</FieldError>
        </Field>
        <Field>
          <Label htmlFor={`${prefixo}-admissao`}>Admissão</Label>
          <Input {...campo("admissao")} defaultValue={v.admissao} inputMode="numeric" placeholder="dd/mm/aaaa" autoComplete="off" onInput={mascara(mascararData)} />
          <FieldError id={`${prefixo}-admissao-erro`}>{erros.admissao}</FieldError>
        </Field>
        <Field>
          <Label htmlFor={`${prefixo}-setor`}>Setor</Label>
          <Input {...campo("setor")} defaultValue={v.setor} autoComplete="off" />
          <FieldError id={`${prefixo}-setor-erro`}>{erros.setor}</FieldError>
        </Field>
        <Field>
          <Label htmlFor={`${prefixo}-funcao`}>Função</Label>
          <Input {...campo("funcao")} defaultValue={v.funcao} autoComplete="off" />
          <FieldError id={`${prefixo}-funcao-erro`}>{erros.funcao}</FieldError>
        </Field>
      </div>
      {erros.geral ? <FieldError>{erros.geral}</FieldError> : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FieldHint>{editar ? "O CPF não muda: é ele que identifica a pessoa na votação." : "O funcionário entra na votação com o CPF e a data de nascimento."}</FieldHint>
        <Button type="submit" size="sm" carregando={pendente}>
          {pendente ? "Salvando…" : editar ? "Salvar" : "Incluir funcionário"}
        </Button>
      </div>
    </form>
  );
}
