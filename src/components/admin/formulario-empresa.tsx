"use client";

import { useActionState, useState } from "react";
import type { EstadoEmpresa } from "@/app/(app)/admin/empresas/nova/actions";
import { UFS } from "@/lib/cadastro/empresa";
import { mascararCnpj } from "@/lib/documentos";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldHint } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Cadastro de empresa cliente. A máscara do CNPJ só ajuda; quem valida é o servidor. */
export function FormularioEmpresa({ acao }: { acao: (anterior: EstadoEmpresa, dados: FormData) => Promise<EstadoEmpresa> }) {
  const [estado, enviar, pendente] = useActionState(acao, {});
  const erros = estado.erros ?? {};
  const v = estado.valores ?? {};
  const [cnpj, setCnpj] = useState("");

  return (
    <form action={enviar} noValidate className="grid gap-5">
      <Field>
        <Label htmlFor="razaoSocial">Razão social</Label>
        <Input id="razaoSocial" name="razaoSocial" defaultValue={v.razaoSocial} autoComplete="organization" aria-invalid={erros.razaoSocial ? true : undefined} aria-describedby="razaoSocial-erro" className="h-11" />
        <FieldError id="razaoSocial-erro">{erros.razaoSocial}</FieldError>
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field>
          <Label htmlFor="nomeFantasia">Nome fantasia (opcional)</Label>
          <Input id="nomeFantasia" name="nomeFantasia" defaultValue={v.nomeFantasia} aria-invalid={erros.nomeFantasia ? true : undefined} aria-describedby="nomeFantasia-dica nomeFantasia-erro" className="h-11" />
          <FieldHint id="nomeFantasia-dica">É o nome que o funcionário vê na votação.</FieldHint>
          <FieldError id="nomeFantasia-erro">{erros.nomeFantasia}</FieldError>
        </Field>
        <Field>
          <Label htmlFor="cnpj">CNPJ</Label>
          <Input
            id="cnpj"
            name="cnpj"
            inputMode="numeric"
            placeholder="00.000.000/0000-00"
            value={cnpj || mascararCnpj(v.cnpj ?? "")}
            onChange={(e) => setCnpj(mascararCnpj(e.target.value))}
            aria-invalid={erros.cnpj ? true : undefined}
            aria-describedby="cnpj-erro"
            className="h-11"
          />
          <FieldError id="cnpj-erro">{erros.cnpj}</FieldError>
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
        <Field>
          <Label htmlFor="cidade">Cidade</Label>
          <Input id="cidade" name="cidade" defaultValue={v.cidade} autoComplete="address-level2" aria-invalid={erros.cidade ? true : undefined} aria-describedby="cidade-erro" className="h-11" />
          <FieldError id="cidade-erro">{erros.cidade}</FieldError>
        </Field>
        <Field>
          <Label htmlFor="uf">Estado</Label>
          <select
            id="uf"
            name="uf"
            // O React zera o formulário depois da ação; a chave remonta o campo com o que foi escolhido.
            key={v.uf ?? ""}
            defaultValue={v.uf ?? ""}
            aria-invalid={erros.uf ? true : undefined}
            aria-describedby="uf-erro"
            className="h-11 w-full rounded-lg border border-input bg-surface px-3 text-base text-foreground transition-[border-color] duration-150 ease-out hover:border-muted focus-visible:border-primary focus-visible:outline-3 focus-visible:outline-primary/35 aria-invalid:border-danger"
          >
            <option value="">UF</option>
            {UFS.map((uf) => (
              <option key={uf} value={uf}>
                {uf}
              </option>
            ))}
          </select>
          <FieldError id="uf-erro">{erros.uf}</FieldError>
        </Field>
      </div>

      <Field>
        <Label htmlFor="emailRh">E-mail do RH (opcional)</Label>
        <Input id="emailRh" name="emailRh" type="email" inputMode="email" defaultValue={v.emailRh} placeholder="rh@empresa.com.br" aria-invalid={erros.emailRh ? true : undefined} aria-describedby="emailRh-dica emailRh-erro" className="h-11" />
        <FieldHint id="emailRh-dica">Fica guardado como contato. O acesso do RH ao painel é liberado pela KeroSeg.</FieldHint>
        <FieldError id="emailRh-erro">{erros.emailRh}</FieldError>
      </Field>

      {erros.geral ? <FieldError>{erros.geral}</FieldError> : null}

      <div className="flex justify-end">
        <Button type="submit" carregando={pendente}>
          {pendente ? "Salvando…" : "Cadastrar empresa"}
        </Button>
      </div>
    </form>
  );
}
