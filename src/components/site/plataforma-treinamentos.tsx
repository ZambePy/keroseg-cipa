import Link from "next/link";
import { Award, BellRing, ClipboardCheck, ScanLine } from "lucide-react";
import { TituloMarca } from "@/components/marca/titulo-marca";
import { Button } from "@/components/ui/button";
import { Revela } from "./movimento";

/*
 * Apresentação da plataforma de treinamentos no site: o caminho de um treinamento,
 * da sala ao aviso de reciclagem. É uma sequência de verdade, por isso a numeração.
 */
const PASSOS = [
  { Icone: ScanLine, titulo: "Presença por QR code", texto: "O funcionário aponta o celular para o código na sala. A lista de presença sai pronta, sem papel para digitar depois." },
  { Icone: ClipboardCheck, titulo: "Avaliação no celular", texto: "No fim do treinamento, cada um responde a prova no próprio aparelho. A nota fica registrada." },
  { Icone: Award, titulo: "Certificado na hora", texto: "Quem foi aprovado assina pelo celular e recebe o certificado com conteúdo, carga horária, instrutor e responsável técnico." },
  { Icone: BellRing, titulo: "Painel de vencimentos", texto: "O RH vê quem está com NR-35, NR-10 ou brigada vencendo nos próximos 60 dias e pede a reciclagem com um toque." },
] as const;

export function PlataformaTreinamentos() {
  return (
    <section id="plataforma" aria-label="Plataforma de treinamentos" className="scroll-mt-20">
      <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28">
        <div className="grid gap-10 rounded-3xl bg-brand p-6 text-brand-foreground sm:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <Revela aoRolar className="grid content-start gap-6">
            <TituloMarca tamanho="lg" linha1="Treinamento sem" linha2="papel para digitar" className="[&_h2]:text-brand-foreground [&_h2>span:last-child]:text-brand-accent" />
            <p className="max-w-[40ch] text-lg text-brand-foreground/85">
              A turma inteira no celular, do começo ao fim. E a sua empresa nunca mais descobre um treinamento vencido na hora da fiscalização.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-white text-[#0b1f3f] hover:bg-white/90">
                <Link href="/t/boa-vista-nr35">Ver uma turma de exemplo</Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="text-brand-foreground hover:bg-white/10">
                <Link href="#turma">Pedir uma turma</Link>
              </Button>
            </div>
          </Revela>

          <ol className="grid gap-px overflow-hidden rounded-2xl bg-white/10">
            {PASSOS.map(({ Icone, titulo, texto }, i) => (
              <li key={titulo}>
                <Revela aoRolar atraso={0.05 + i * 0.06} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 bg-brand p-5">
                  <span className="grid size-11 place-items-center rounded-full bg-white text-[#0b1f3f]">
                    <Icone aria-hidden className="size-5" strokeWidth={1.75} />
                  </span>
                  <div className="grid gap-1">
                    <h3 className="font-display text-lg font-bold">
                      <span className="text-brand-accent tabular">{i + 1}.</span> {titulo}
                    </h3>
                    <p className="text-base text-brand-foreground/80">{texto}</p>
                  </div>
                </Revela>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
