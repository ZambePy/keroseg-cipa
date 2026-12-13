import { CabecalhoPagina } from "@/components/site/cabecalho-pagina";
import { CascaSite } from "@/components/site/casca-site";
import { metaSite } from "@/lib/site/meta";

export const metadata = metaSite("Privacidade", "Quais dados a KeroSeg coleta no site e na votação da CIPA, para quê e como pedir a correção ou a exclusão.");

/*
 * RASCUNHO escrito pelo desenvolvedor a partir do que o sistema realmente faz.
 * Precisa de revisão da KeroSeg (e, de preferência, de um advogado) antes de o site ir ao ar:
 * faltam a razão social, o CNPJ, o encarregado e os prazos de guarda definitivos.
 */
const SECOES: Array<{ titulo: string; itens: string[] }> = [
  {
    titulo: "Quando você pede um orçamento",
    itens: [
      "Guardamos o que você escreve no formulário: nome, empresa, telefone e as respostas do pedido.",
      "Usamos esses dados só para responder ao seu pedido. Não enviamos propaganda nem repassamos a outras empresas.",
      "O formulário também abre o WhatsApp com a mensagem pronta. A conversa ali segue as regras do próprio WhatsApp.",
    ],
  },
  {
    titulo: "Quando você vota na eleição da CIPA",
    itens: [
      "Você entra com o CPF e a data de nascimento, que a sua empresa informou à KeroSeg, só para confirmar quem é você e impedir voto duplicado.",
      "O CPF não é guardado como número legível: o sistema guarda apenas um código embaralhado, que não pode ser convertido de volta.",
      "O sistema registra que você votou, mas não em quem. O voto fica separado, sem nome, sem horário e sem ligação com você. Nem a sua empresa nem a KeroSeg conseguem ver o seu voto.",
      "O RH da sua empresa vê apenas quem já votou e quem falta. O resultado aparece para todos depois que a votação encerra.",
    ],
  },
  {
    titulo: "Quando você faz um treinamento",
    itens: [
      "Você entra com o CPF e a data de nascimento para registrar a presença, fazer a avaliação e receber o certificado.",
      "Ficam guardados a presença, a nota e o certificado. A sua empresa e a KeroSeg veem esses dados, porque a norma exige que a empresa arquive o certificado.",
      "Quem tiver o código do certificado consegue conferi-lo.",
    ],
  },
  {
    titulo: "O que fica no seu aparelho",
    itens: [
      "Um cookie de sessão, necessário para você votar ou usar o painel. Ele não é usado para propaganda.",
      "A sua escolha de tema (claro ou escuro) e, no painel da empresa, as etapas que você marcou como feitas.",
      "O site não usa cookies de publicidade nem rastreadores de terceiros.",
    ],
  },
  {
    titulo: "Quem ajuda a manter o serviço",
    itens: [
      "Os dados ficam em serviços contratados para hospedagem do site, banco de dados e envio de e-mail. Eles tratam os dados em nome da KeroSeg e podem ter servidores fora do Brasil.",
      "Fora isso, os dados só são compartilhados quando a lei exige.",
    ],
  },
  {
    titulo: "Por quanto tempo guardamos",
    itens: [
      "Pedidos de orçamento: enquanto durar o atendimento e a relação comercial.",
      "Documentos da eleição da CIPA: pelo prazo que a NR-5 exige da empresa.",
    ],
  },
  {
    titulo: "Os seus direitos",
    itens: [
      "Você pode pedir para ver, corrigir ou apagar os seus dados, e tirar dúvidas sobre o uso deles, como prevê a Lei Geral de Proteção de Dados (LGPD).",
      "Para os dados da votação, fale primeiro com o RH da sua empresa, que é quem informa e corrige o cadastro.",
      "Para os demais, fale com a KeroSeg pelos contatos no rodapé desta página.",
    ],
  },
];

export default function PaginaPrivacidade() {
  return (
    <CascaSite>
      <CabecalhoPagina linha1="Os seus dados," linha2="com clareza" texto="O que a KeroSeg coleta no site e na votação da CIPA, para quê e como você pede a correção ou a exclusão." />
      <div className="mx-auto grid w-full max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28">
        {SECOES.map((s) => (
          <section key={s.titulo} className="grid gap-5 border-t border-border py-9 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
            <h2 className="font-display text-2xl font-bold text-foreground">{s.titulo}</h2>
            <ul className="grid gap-3">
              {s.itens.map((i) => (
                <li key={i} className="max-w-[66ch] text-lg text-muted">
                  {i}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </CascaSite>
  );
}
