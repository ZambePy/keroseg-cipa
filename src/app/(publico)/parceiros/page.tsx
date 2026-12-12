import { CabecalhoPagina } from "@/components/site/cabecalho-pagina";
import { CascaSite } from "@/components/site/casca-site";
import { FormularioWhatsapp, type CampoWhatsapp } from "@/components/site/formulario-whatsapp";
import { Revela } from "@/components/site/movimento";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { metaSite } from "@/lib/site/meta";

export const metadata = metaSite("Parceria para contabilidades", "Indique à KeroSeg os clientes que precisam regularizar a SST no eSocial e receba comissão pela indicação.");

const PASSOS = [
  { titulo: "Você indica", texto: "O seu cliente está com pendência de SST no eSocial. Você passa o contato para a KeroSeg." },
  { titulo: "A KeroSeg resolve", texto: "A equipe faz os laudos, os exames e os envios. O seu cliente fica regular e continua seu." },
  { titulo: "Você recebe", texto: "Cada contrato fechado por indicação gera comissão para o escritório." },
] as const;

const CAMPOS: readonly CampoWhatsapp[] = [
  { nome: "nome", rotulo: "Seu nome", obrigatorio: "Diga o seu nome.", autoComplete: "name" },
  { nome: "escritorio", rotulo: "Escritório", obrigatorio: "Diga o nome do escritório.", autoComplete: "organization" },
  { nome: "telefone", rotulo: "Telefone com DDD", tipo: "tel", obrigatorio: "Digite o telefone com DDD.", autoComplete: "tel" },
  { nome: "cidade", rotulo: "Cidade" },
  { nome: "mensagem", rotulo: "Algum cliente em mente?", tipo: "area" },
];

export default function PaginaParceiros() {
  return (
    <CascaSite>
      <CabecalhoPagina
        linha1="Contador indica,"
        linha2="KeroSeg resolve"
        texto="É o contador quem primeiro vê que a empresa está irregular no eSocial. Indique a KeroSeg e receba por isso."
      />

      <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
        <ol className="grid gap-4 lg:grid-cols-3">
          {PASSOS.map((p, i) => (
            <li key={p.titulo}>
              <Revela aoRolar atraso={i * 0.07} className="grid h-full content-start gap-4 rounded-3xl bg-surface p-7 shadow-card">
                <span className="grid size-12 place-items-center rounded-full bg-success-mark font-display text-lg font-extrabold text-success-foreground">{i + 1}</span>
                <h2 className="font-display text-2xl font-extrabold text-foreground">{p.titulo}</h2>
                <p className="text-base text-muted">{p.texto}</p>
              </Revela>
            </li>
          ))}
        </ol>
      </div>

      <section id="parceria" aria-label="Quero ser parceiro" className="scroll-mt-20">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 pb-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:pb-28">
          <Revela aoRolar className="grid gap-6">
            <TituloMarca tamanho="lg" linha1="Quero ser" linha2="parceiro" />
            <p className="max-w-[40ch] text-lg text-muted">Deixe o contato do escritório. A KeroSeg explica como funciona a comissão e combina os detalhes com você.</p>
          </Revela>
          <Revela aoRolar atraso={0.08}>
            <FormularioWhatsapp id="parceria" origem="parceria" abertura="Olá, KeroSeg! Sou de um escritório de contabilidade e quero ser parceiro." campos={CAMPOS} />
          </Revela>
        </div>
      </section>
    </CascaSite>
  );
}
