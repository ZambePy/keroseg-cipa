import type { Metadata } from "next";
import Link from "next/link";
import { mascararCnpj } from "@/lib/documentos";
import { dataCurta } from "@/lib/formatar";
import { buscarCertificado, diasAte } from "@/lib/treinamentos";
import { BotaoImprimirCertificado } from "@/components/treinamento/imprimir";
import { LinkInvalido } from "@/components/votacao/link-invalido";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Certificado de treinamento", robots: { index: false, follow: false } };

const dataLonga = (iso: string) => new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Sao_Paulo" }).format(new Date(iso));
const dataHora = (iso: string) => new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(iso));

/*
 * Certificado do treinamento, aberto pelo código (serve também para conferir se é verdadeiro).
 * Traz os itens que a NR-1 pede: trabalhador, conteúdo programático, carga horária, data, local,
 * instrutor com qualificação e responsável técnico. A assinatura aqui é o registro eletrônico
 * do aceite; a assinatura digital ICP-Brasil ainda NÃO está ligada (ver docs/treinamentos.md).
 */
export default async function PaginaCertificado({ params }: PageProps<"/certificado/[codigo]">) {
  const { codigo } = await params;
  const c = buscarCertificado(codigo);
  if (!c) return <LinkInvalido />;
  const { certificado, turma, curso, empresa, trabalhador } = c;
  const valido = diasAte(certificado.validoAte) >= 0;

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-5 px-4 py-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="text-base text-muted">
          Certificado <span className="font-semibold text-foreground tabular">{certificado.codigo}</span> ·{" "}
          <span className={valido ? "font-semibold text-success dark:text-success-mark" : "font-semibold text-danger"}>{valido ? `válido até ${dataCurta(certificado.validoAte)}` : `vencido em ${dataCurta(certificado.validoAte)}`}</span>
        </p>
        <BotaoImprimirCertificado />
      </div>

      <article className="certificado relative overflow-hidden rounded-2xl bg-white p-6 text-[#0b1f3f] shadow-lift sm:p-10">
        {/* Faixa diagonal da marca, em cor cheia. */}
        <div aria-hidden className="absolute -top-10 right-10 hidden h-[140%] w-16 rotate-[14deg] bg-[#014289] sm:block" />
        <div aria-hidden className="absolute -top-10 right-4 hidden h-[140%] w-2 rotate-[14deg] bg-[#3da531] sm:block" />

        <div className="relative grid gap-6 sm:pr-36">
          {/* eslint-disable-next-line @next/next/no-img-element -- imagem fixa, precisa sair na impressão */}
          <img src="/marca/keroseg-logo-horizontal.png" alt="KeroSeg" className="h-10 w-auto justify-self-start" />

          <div>
            <p className="font-display text-3xl leading-none font-extrabold uppercase sm:text-4xl">
              Certificado <span className="block text-[#2e7d1f]">de treinamento</span>
            </p>
            <div aria-hidden className="mt-3 h-1.5 w-14 rounded-full bg-[#3da531]" />
          </div>

          <p className="max-w-[62ch] text-base leading-relaxed sm:text-lg">
            Certificamos que <strong className="font-display text-xl font-extrabold sm:text-2xl">{trabalhador.nome}</strong>, CPF {trabalhador.cpfFinal}, {trabalhador.funcao.toLowerCase()} da empresa{" "}
            <strong>{empresa.razaoSocial}</strong> (CNPJ {mascararCnpj(empresa.cnpj)}), concluiu com aproveitamento o treinamento{" "}
            <strong>
              {curso.norma} {curso.nome}
            </strong>
            , com carga horária de <strong>{curso.cargaHoras} horas</strong>, realizado em {dataLonga(turma.inicio)}, em {turma.local}.
          </p>

          <div className="grid gap-6 sm:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <h2 className="text-sm font-bold text-[#4b5b78]">Conteúdo programático</h2>
              <ul className="mt-2 grid list-disc gap-1 pl-5 text-sm leading-snug">
                {curso.conteudo.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
            <dl className="grid content-start gap-3 text-sm">
              <div>
                <dt className="font-bold text-[#4b5b78]">Instrutor</dt>
                <dd>
                  {turma.instrutor.nome}
                  <br />
                  {turma.instrutor.qualificacao}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-[#4b5b78]">Responsável técnico</dt>
                <dd>
                  {turma.responsavelTecnico.nome}
                  <br />
                  {turma.responsavelTecnico.qualificacao}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-[#4b5b78]">Validade</dt>
                <dd className="tabular">Reciclagem até {dataCurta(certificado.validoAte)}</dd>
              </div>
            </dl>
          </div>

          <div className="grid gap-6 border-t border-[#d5dce8] pt-5 text-sm sm:grid-cols-3">
            <div>
              <p className="font-bold">{trabalhador.nome}</p>
              <p className="text-[#4b5b78]">Trabalhador. Assinou pelo celular em {dataHora(certificado.emitidoEm)}.</p>
            </div>
            <div>
              <p className="font-bold">{turma.instrutor.nome}</p>
              <p className="text-[#4b5b78]">Instrutor</p>
            </div>
            <div>
              <p className="font-bold">{turma.responsavelTecnico.nome}</p>
              <p className="text-[#4b5b78]">Responsável técnico</p>
            </div>
          </div>

          <p className="text-xs text-[#4b5b78] tabular">Código de conferência {certificado.codigo}.</p>
        </div>
      </article>

      <p className="text-sm text-muted print:hidden">
        Qualquer pessoa com este código confere o certificado nesta página.{" "}
        <Link href="/treinamentos" className="underline underline-offset-4 hover:text-foreground">
          Conheça os treinamentos da KeroSeg
        </Link>
      </p>
    </div>
  );
}
