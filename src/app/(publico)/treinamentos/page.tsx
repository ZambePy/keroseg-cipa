import { CabecalhoPagina } from "@/components/site/cabecalho-pagina";
import { PlataformaTreinamentos } from "@/components/site/plataforma-treinamentos";
import { CascaSite } from "@/components/site/casca-site";
import { FormularioWhatsapp, type CampoWhatsapp } from "@/components/site/formulario-whatsapp";
import { Revela } from "@/components/site/movimento";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { TREINAMENTOS } from "@/lib/site/conteudo";
import { metaSite } from "@/lib/site/meta";

export const metadata = metaSite("Treinamentos de NR", "Treinamentos das Normas Regulamentadoras, brigada de incêndio e primeiros socorros para a equipe da sua empresa.");

const CAMPOS: readonly CampoWhatsapp[] = [
  { nome: "nome", rotulo: "Seu nome", obrigatorio: "Diga o seu nome.", autoComplete: "name" },
  { nome: "empresa", rotulo: "Empresa", obrigatorio: "Diga o nome da empresa.", autoComplete: "organization" },
  { nome: "telefone", rotulo: "Telefone com DDD", tipo: "tel", obrigatorio: "Digite o telefone com DDD.", autoComplete: "tel" },
  { nome: "treinamento", rotulo: "Treinamento", tipo: "lista", obrigatorio: "Escolha o treinamento.", opcoes: [...TREINAMENTOS.map((t) => `${t.nr}: ${t.nome}`), "Outro"] },
  { nome: "pessoas", rotulo: "Quantas pessoas" },
  { nome: "cidade", rotulo: "Cidade" },
];

export default function PaginaTreinamentos() {
  return (
    <CascaSite>
      <CabecalhoPagina
        linha1="Equipe treinada,"
        linha2="empresa protegida"
        texto="A KeroSeg monta a turma para a sua empresa. Você escolhe o treinamento e diz quantas pessoas; a data e o local são combinados com você."
      />

      <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
        <ul className="grid">
          {TREINAMENTOS.map((t) => (
            <li key={t.nr + t.nome} className="border-t border-border last:border-b">
              <Revela aoRolar className="grid gap-x-8 gap-y-2 py-6 sm:grid-cols-[6rem_minmax(0,5fr)_minmax(0,6fr)] sm:items-baseline">
                <span className="font-display text-xl font-extrabold text-success dark:text-success-mark">{t.nr}</span>
                <span className="font-display text-xl font-extrabold text-foreground">{t.nome}</span>
                <span className="grid gap-1 text-base text-muted">
                  {t.paraQuem}
                  {t.reciclagem ? <span className="text-sm font-semibold text-foreground">Reciclagem: {t.reciclagem.toLowerCase()}</span> : null}
                </span>
              </Revela>
            </li>
          ))}
        </ul>
      </div>

      <PlataformaTreinamentos />

      <section id="turma" aria-label="Pedir uma turma" className="scroll-mt-20">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 pb-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:pb-28">
          <Revela aoRolar className="grid gap-6">
            <TituloMarca tamanho="lg" linha1="Peça uma" linha2="turma" />
            <p className="max-w-[40ch] text-lg text-muted">Diga qual treinamento e para quantas pessoas. A KeroSeg responde com as datas e o valor.</p>
          </Revela>
          <Revela aoRolar atraso={0.08}>
            <FormularioWhatsapp id="turma" origem="treinamento" abertura="Olá, KeroSeg! Quero uma turma de treinamento." campos={CAMPOS} />
          </Revela>
        </div>
      </section>
    </CascaSite>
  );
}
