import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { CalendarClock, Lock, ShieldCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EstadoErro, EstadoSemConexao, EstadoVazio } from "@/components/estados";
import { IconeCirculo, IconeEstado } from "@/components/icone-estado";
import { FaixaDiagonal } from "@/components/marca/faixa-diagonal";
import { Logo } from "@/components/marca/logo";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { StatusEleicaoBadge } from "@/components/status-eleicao";
import { AlternarTema } from "@/components/tema/alternar-tema";
import { DemoBotoes, DemoCedula, DemoEntrada, DemoFechamento, DemoParticipacao } from "./demos";

/*
 * Página /design: vitrine do sistema visual para validar antes das telas.
 * Só existe em desenvolvimento; em produção responde 404.
 */

export const metadata: Metadata = { title: "Sistema de design" };

const CORES: ReadonlyArray<{ nome: string; token: string; claro: string; escuro: string; uso: string }> = [
  { nome: "Fundo", token: "background", claro: "#F7F7F7", escuro: "#061430", uso: "Fundo das telas" },
  { nome: "Superfície", token: "surface", claro: "#FFFFFF", escuro: "#0E2347", uso: "Cartões, campos" },
  { nome: "Texto", token: "foreground", claro: "#081E4E", escuro: "#EAF0F8", uso: "Títulos e texto" },
  { nome: "Texto secundário", token: "muted", claro: "#5B6B87", escuro: "#9FB3CE", uso: "Apoio, legendas de campo" },
  { nome: "Borda", token: "border", claro: "#DCE3EC", escuro: "#1F3C68", uso: "Divisórias" },
  { nome: "Estrutura", token: "brand", claro: "#001C44", escuro: "#102B57", uso: "Blocos de destaque" },
  { nome: "Primária", token: "primary", claro: "#014289", escuro: "#6FA8EB", uso: "Botões, links, foco" },
  { nome: "Sucesso", token: "success", claro: "#2E7D1F", escuro: "#55C244", uso: "Confirmar voto, já votou" },
  { nome: "Aviso", token: "warning", claro: "#FCA405", escuro: "#FCA405", uso: "Só aviso, texto escuro" },
  { nome: "Erro", token: "danger", claro: "#B42318", escuro: "#FF8A7E", uso: "Erros" },
];

const ESCALA = [
  { px: 48, classe: "text-5xl font-extrabold font-display", exemplo: "64%" },
  { px: 32, classe: "text-3xl font-bold font-display", exemplo: "Eleição da CIPA" },
  { px: 24, classe: "text-2xl font-semibold font-display", exemplo: "Cacheta" },
  { px: 18, classe: "text-lg font-semibold", exemplo: "Metalúrgica Boa Vista Ltda." },
  { px: 16, classe: "text-base", exemplo: "Seu voto é secreto: a empresa só fica sabendo que você votou." },
  { px: 14, classe: "text-sm text-muted", exemplo: "Sérgio Aparecido Lima · Produção" },
] as const;

const EXEMPLOS_STATUS = [
  { status: "agendada", linha: "Começa em 07/12 às 07:00" },
  { status: "aberta", linha: "Aberta até 08/12 às 18:00" },
  { status: "encerrada", linha: "Encerrada em 08/12 às 18:00" },
] as const;

function Secao({ id, titulo, descricao, children }: { id: string; titulo: string; descricao?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-5 border-t border-border py-10 first:border-t-0 sm:py-12">
      <div className="grid gap-1">
        <h2 id={id} className="text-2xl font-bold">
          {titulo}
        </h2>
        {descricao ? <p className="max-w-[65ch] text-base text-muted">{descricao}</p> : null}
      </div>
      {children}
    </section>
  );
}

export default function PaginaDesign() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b border-border bg-surface/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo altura={32} prioridade />
            <span className="hidden border-l border-border pl-3 text-sm font-semibold text-muted sm:inline">
              Sistema de design
            </span>
          </div>
          <AlternarTema />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-6 py-10 sm:py-14">
          <TituloMarca linha1="Sistema" linha2="de design" nivel="h1" tamanho="lg" />
          <p className="max-w-[60ch] text-lg text-muted">
            Tokens, tipografia e componentes da plataforma de eleição da CIPA. Esta página só existe em
            desenvolvimento: serve para aprovar o visual antes de montar as telas.
          </p>
        </div>

        <Secao id="cores" titulo="Cores" descricao="Tokens semânticos. Os componentes usam só estes nomes, nunca o hex direto.">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {CORES.map((c) => (
              <li key={c.token} className="overflow-hidden rounded-2xl bg-surface shadow-card dark:ring-1 dark:ring-border">
                <div className="h-16 border-b border-border" style={{ background: `var(--${c.token})` }} />
                <div className="grid gap-0.5 p-3">
                  <p className="text-sm font-semibold">{c.nome}</p>
                  <p className="text-xs text-muted">--{c.token}</p>
                  <p className="text-xs text-muted tabular">
                    {c.claro} · {c.escuro}
                  </p>
                  <p className="mt-1 text-xs text-muted">{c.uso}</p>
                </div>
              </li>
            ))}
          </ul>
        </Secao>

        <Secao
          id="tipografia"
          titulo="Tipografia"
          descricao="Montserrat nos títulos e números grandes; Inter no texto, nos formulários e nas tabelas. Escala 14 / 16 / 18 / 24 / 32 / 48."
        >
          <Card>
            <CardContent className="grid gap-5">
              {ESCALA.map((t) => (
                <div key={t.px} className="grid gap-1 sm:grid-cols-[4rem_1fr] sm:items-baseline sm:gap-4">
                  <span className="text-xs text-muted tabular">{t.px} px</span>
                  <p className={t.classe}>{t.exemplo}</p>
                </div>
              ))}
            </CardContent>
          </Card>
          <div className="grid gap-6 sm:grid-cols-2">
            <Card>
              <CardContent className="grid gap-4">
                <p className="text-sm font-semibold text-muted">Título da marca (painéis e página inicial)</p>
                <TituloMarca linha1="Andamento" linha2="da votação" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="grid gap-4">
                <p className="text-sm font-semibold text-muted">Logo</p>
                <div className="flex flex-wrap items-end gap-6">
                  <Logo versao="vertical" altura={96} />
                  <Logo versao="escudo" altura={48} />
                </div>
              </CardContent>
            </Card>
          </div>
        </Secao>

        <Secao
          id="botoes"
          titulo="Botões"
          descricao="Um estilo por função. Encolhem um pouco ao toque. 44 px nos painéis, 48 px na votação, 56 px no botão fixo da cédula."
        >
          <Card>
            <CardContent className="grid gap-6">
              <div className="flex flex-wrap items-center gap-3">
                <Button>Entrar</Button>
                <Button variant="confirm">Confirmar voto</Button>
                <Button variant="secondary">Copiar link</Button>
                <Button variant="ghost">Cancelar</Button>
                <Button variant="danger">Remover</Button>
                <Button disabled>Desabilitado</Button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">Pequeno 36</Button>
                <Button size="md">Médio 44</Button>
                <Button size="lg">Grande 48</Button>
                <Button size="xl">Votação 56</Button>
              </div>
              <DemoBotoes />
            </CardContent>
          </Card>
        </Secao>

        <Secao
          id="campos"
          titulo="Campos"
          descricao="Rótulo sempre visível, teclado numérico no celular, máscara enquanto digita, erro anunciado ao leitor de tela."
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Entrada do eleitor</CardTitle>
                <CardDescription>CPF e data de nascimento, com validação.</CardDescription>
              </CardHeader>
              <CardContent>
                <DemoEntrada />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Estados do campo</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-5">
                <Field>
                  <Label htmlFor="ex-normal">Busca por nome</Label>
                  <Input id="ex-normal" placeholder="Digite um nome" />
                </Field>
                <Field>
                  <Label htmlFor="ex-erro">E-mail do RH</Label>
                  <Input id="ex-erro" defaultValue="rh@empresa" aria-invalid aria-describedby="ex-erro-msg" />
                  <FieldError id="ex-erro-msg">Confira o e-mail: falta o domínio.</FieldError>
                </Field>
                <Field>
                  <Label htmlFor="ex-desab">CNPJ</Label>
                  <Input id="ex-desab" defaultValue="11.222.333/0001-81" disabled />
                </Field>
              </CardContent>
            </Card>
          </div>
        </Secao>

        <Secao
          id="cedula"
          titulo="Cédula"
          descricao="A tela que mais importa. Uma tarefa por tela, alvos grandes, apelido em destaque. Use as setas do teclado para trocar a opção."
        >
          <div className="mx-auto w-full max-w-md">
            <DemoCedula />
          </div>
        </Secao>

        <Secao id="estados-eleicao" titulo="Estados da eleição" descricao="Relógio = agendada, urna = aberta, troféu = resultado.">
          <div className="grid gap-4 sm:grid-cols-3">
            {EXEMPLOS_STATUS.map(({ status, linha }) => (
              <Card key={status}>
                <CardContent className="flex items-center gap-4">
                  <IconeEstado status={status} />
                  <div className="grid justify-items-start gap-1.5">
                    <StatusEleicaoBadge status={status} />
                    <p className="text-sm text-muted tabular">{linha}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="success">Votou em 06/12</Badge>
            <Badge>Ainda não votou</Badge>
            <Badge variant="info">Titular</Badge>
            <Badge variant="info">Suplente</Badge>
            <Badge variant="danger">3 bloqueios hoje</Badge>
          </div>
        </Secao>

        <Secao id="destaques" titulo="Participação e fechamento" descricao="O bloco azul-marinho mostra só participação, nunca votos. O check fecha a votação.">
          <div className="grid items-start gap-6 md:grid-cols-2">
            <DemoParticipacao />
            <Card className="relative overflow-hidden">
              <FaixaDiagonal className="absolute top-0 left-0" />
              <CardContent className="pt-14">
                <DemoFechamento />
              </CardContent>
            </Card>
          </div>
        </Secao>

        <Secao id="cartoes" titulo="Cartões e ícones" descricao="Cartão branco, raio 16, sombra suave. Ícones de traço 1.75 em círculo claro.">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex items-center gap-3">
                <IconeCirculo Icone={ShieldCheck} />
                <CardTitle>Voto secreto</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-base text-muted">Ninguém consegue ligar uma pessoa ao voto dela, nem o RH, nem a KeroSeg.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex items-center gap-3">
                <IconeCirculo Icone={CalendarClock} />
                <CardTitle>Período</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-1">
                <p className="text-base tabular">07/12 às 07:00 até 08/12 às 18:00</p>
                <p className="text-sm text-muted">Horário de Brasília</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Com rodapé</CardTitle>
                <CardDescription>Ações no fim do cartão.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-base text-muted">Link da votação pronto para enviar.</p>
              </CardContent>
              <CardFooter>
                <Button variant="secondary" size="sm">
                  Copiar link
                </Button>
              </CardFooter>
            </Card>
          </div>
        </Secao>

        <Secao id="avisos" titulo="Avisos" descricao="Laranja só para aviso. Mensagens com as palavras do protótipo.">
          <div className="grid gap-3 md:grid-cols-2">
            <Alert variant="info" title="Seu voto é secreto.">
              A empresa só fica sabendo que você votou, nunca em quem.
            </Alert>
            <Alert variant="success" title="Você já votou.">
              Cada pessoa vota uma vez só.
            </Alert>
            <Alert variant="warning" title="A votação ainda não começou.">
              Volte a partir de <strong>07/12 às 07:00</strong>.
            </Alert>
            <Alert variant="danger" title="Muitas tentativas.">
              Tente de novo em 15 minutos ou procure o RH.
            </Alert>
          </div>
        </Secao>

        <Secao id="estados" titulo="Carregando, vazio, erro e sem conexão" descricao="Toda tela precisa dos quatro.">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardContent className="grid gap-4" aria-busy>
                <span className="sr-only">Carregando…</span>
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <div className="grid gap-3 pt-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="size-10 rounded-full" />
                      <div className="grid flex-1 gap-2">
                        <Skeleton className="h-4 w-3/5" />
                        <Skeleton className="h-3 w-2/5" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <EstadoVazio titulo="Todo mundo já votou." descricao="Não falta ninguém nesta lista." />
            </Card>
            <Card>
              <EstadoErro
                titulo="Não foi possível carregar o andamento."
                descricao="Tente de novo em alguns segundos."
                acao={<Button variant="secondary">Tentar de novo</Button>}
              />
            </Card>
            <Card>
              <EstadoSemConexao acao={<Button variant="secondary">Tentar de novo</Button>} />
            </Card>
          </div>
        </Secao>

        <footer className="flex items-start gap-2 border-t border-border py-8 text-sm text-muted">
          <Lock aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
          <p>KeroSeg Segurança do Trabalho · Mais que conformidade. Segurança para crescer.</p>
        </footer>
      </main>
    </div>
  );
}
