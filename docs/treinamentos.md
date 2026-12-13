# Plataforma de treinamentos

Pedido do dono em 12/12. Continua a plataforma da CIPA: mesmo login do funcionário (CPF + nascimento),
mesmo painel do RH, mesma marca. **Hoje roda só em demonstração** (dados em memória, `src/lib/treinamentos/mock.ts`).

## O que existe

| Rota | Quem usa | O que faz |
|---|---|---|
| `/t/[token]` | Funcionário | Link e QR code da turma: entra, registra presença, faz a avaliação, assina e recebe o certificado |
| `/certificado/[codigo]` | Qualquer pessoa com o código | Certificado para imprimir ou salvar em PDF; serve também para conferir |
| `/painel/treinamentos` | RH | Vencidos, vencendo em 60 dias e em dia; pedido de reciclagem pelo WhatsApp; turmas da empresa |
| `/painel/treinamentos/[id]` | RH | Lista de presença, notas e certificados da turma (só da própria empresa) |
| `/admin/treinamentos` | KeroSeg | Todas as turmas |
| `/admin/treinamentos/[id]` | KeroSeg (instrutor) | QR code da sala, fase da turma e lista ao vivo |
| `/treinamentos#plataforma` | Site | Apresentação da plataforma |

Demonstração: `/t/boa-vista-nr35` (presença aberta) e `/t/vale-verde-nr5` (agendada, os eleitos da CIPA).

## Regras (ficam nos dados, testadas em `tests/unit/treinamentos.test.ts`)

- Só entra quem está inscrito na turma, com CPF e data de nascimento. Cinco erros bloqueiam por 15 minutos.
- Quem conduz a turma muda a fase: agendada, presença aberta, avaliação aberta, encerrada.
- A presença só é aceita com a lista aberta. A avaliação exige presença e só pode ser feita uma vez.
- O gabarito nunca vai para o navegador. Nota mínima 7.
- O certificado só sai para quem foi aprovado e assinou o recebimento.
- O painel de vencimentos usa o certificado mais recente de cada pessoa em cada curso. Avisa com 60 dias.

## O que falta (não está feito)

- **Banco.** Nada disso está no Supabase. Faltam as tabelas, o RLS e trocar `src/lib/treinamentos/index.ts` para o banco.
- **Cadastro.** Não há tela para criar curso, turma nem inscrever pessoas. As turmas de hoje vêm do seed.
- **Aviso automático.** O painel mostra o que vence, mas ninguém recebe e-mail nem WhatsApp sozinho. Precisa do Resend e de uma tarefa agendada.
- **Assinatura ICP-Brasil.** O certificado registra o aceite eletrônico do trabalhador (quem, quando). A NR-1 aceita documento digital com certificado ICP-Brasil; isso **não** está ligado. Até lá, o caminho seguro é imprimir e colher as assinaturas do instrutor e do responsável técnico.
- **Nova tentativa.** Quem fica abaixo da nota mínima não tem botão de refazer; o instrutor ainda não consegue liberar.
- **Treinamento a distância.** Fora do escopo por decisão do dono: só o presencial digitalizado (EAD exige o Anexo II da NR-1).

## Para a KeroSeg revisar

Tudo em `src/lib/treinamentos/cursos.ts` foi escrito pelo desenvolvedor: carga horária, prazo de reciclagem,
conteúdo programático e perguntas. O instrutor e o responsável técnico do seed são fictícios.
O texto do certificado também precisa da conferência dela contra a NR-1.
