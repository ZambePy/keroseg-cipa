import type { Metadata } from "next";
import QRCode from "qrcode";
import { dataHoraCurta, dataHoraLonga } from "@/lib/formatar";
import { contextoRh } from "@/lib/painel-rh";
import { urlVotacao } from "@/lib/url";
import { CabecalhoPainel } from "@/components/shell/cabecalho-painel";
import { BotaoCopiar } from "@/components/painel/botao-copiar";
import { BotaoImprimir, MensagensProntas } from "@/components/painel/mensagens-prontas";
import { EstadoErro } from "@/components/estados";

export const metadata: Metadata = { title: "Divulgação" };

/** Tudo para avisar a equipe: link, mensagens prontas e o cartaz com QR code para o mural. */
export default async function PaginaDivulgacao() {
  const { sessao, empresa, eleicao } = await contextoRh();
  if (!empresa || !eleicao) {
    return <EstadoErro titulo="Nenhuma eleição cadastrada." descricao="A KeroSeg ainda não configurou a eleição da sua empresa." />;
  }

  const url = await urlVotacao(eleicao.token);
  const qr = await QRCode.toString(url, { type: "svg", margin: 1, color: { dark: "#061430", light: "#FFFFFF" } });
  const inicio = dataHoraCurta(eleicao.inicio);
  const fim = dataHoraCurta(eleicao.fim);

  const mensagens = [
    {
      titulo: "Convite",
      quando: "Para mandar quando a votação abrir.",
      texto: `Pessoal, a eleição da CIPA da ${empresa.razaoSocial} é pelo celular.\n\nVote de ${inicio} até ${fim}:\n${url}\n\nVocê entra com o CPF e a data de nascimento. O voto é secreto.`,
    },
    {
      titulo: "Lembrete",
      quando: "Para o meio do período, a quem ainda falta.",
      texto: `Lembrete: a votação da CIPA vai até ${fim}.\n\nQuem ainda não votou leva menos de um minuto:\n${url}`,
    },
    {
      titulo: "Último dia",
      quando: "Para a manhã do dia em que encerra.",
      texto: `Hoje é o último dia para votar na CIPA. A votação encerra ${fim}.\n\n${url}`,
    },
  ];

  return (
    <div className="grid gap-4">
      <CabecalhoPainel
        className="mb-2 print:hidden"
        titulo="Divulgação"
        subtitulo="Quanto mais gente souber, mais gente vota. Está tudo pronto para copiar."
        pessoa={{ nome: sessao.nome, papel: "RH" }}
      />

      <section className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-kero-azul p-5 text-white shadow-card sm:p-7 print:hidden">
        <div className="grid min-w-0 flex-1 gap-1">
          <h2 className="text-sm font-semibold text-white/75">Link da votação</h2>
          <p className="font-display text-lg font-bold break-all sm:text-xl">{url}</p>
        </div>
        <BotaoCopiar texto={url} rotulo="Copiar link" aviso="Link copiado. Cole no grupo da empresa." className="bg-white text-[#0b1f3f] hover:bg-white/90" />
      </section>

      <div className="print:hidden">
        <MensagensProntas mensagens={mensagens} />
      </div>

      <section className="grid gap-5 rounded-2xl bg-surface/90 p-5 shadow-card sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center dark:ring-1 dark:ring-border print:block print:bg-transparent print:p-0 print:shadow-none print:ring-0">
        <div className="grid max-w-[46ch] gap-3 print:hidden">
          <h2 className="font-display text-xl font-bold">Cartaz para o mural</h2>
          <p className="text-base text-muted">
            Imprima e cole no refeitório, no vestiário e perto do relógio de ponto. A pessoa aponta a câmera do celular para o código e já cai na votação.
          </p>
          <div>
            <BotaoImprimir />
          </div>
        </div>

        {/* O cartaz: é só isto que sai na impressão (regra `.cartaz` em globals.css). */}
        <div className="cartaz mx-auto grid w-full max-w-[340px] justify-items-center gap-4 rounded-2xl bg-white p-7 text-center text-[#0b1f3f] shadow-lift">
          <p className="text-sm font-semibold text-[#4b5b78]">{empresa.razaoSocial}</p>
          <p className="font-display text-3xl leading-none font-extrabold uppercase">
            Eleição <span className="block text-[#2e7d1f]">da CIPA</span>
          </p>
          <span role="img" aria-label="QR code do link da votação" className="block w-52 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
          <p className="font-display text-lg leading-tight font-bold">Aponte a câmera do celular e vote</p>
          <p className="text-sm text-[#4b5b78]">
            De {dataHoraLonga(eleicao.inicio)}
            <br />
            até {dataHoraLonga(eleicao.fim)}
          </p>
          <p className="text-sm font-semibold">Entre com CPF e data de nascimento. Seu voto é secreto.</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- imagem fixa do cartaz, precisa sair na impressão */}
          <img src="/marca/keroseg-logo-horizontal.png" alt="KeroSeg" className="mt-1 h-9 w-auto" />
        </div>
      </section>
    </div>
  );
}
