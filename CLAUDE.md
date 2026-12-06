# CLAUDE.md

Contexto para o Claude Code (e qualquer pessoa) que for mexer neste repositório. Todo o desenvolvimento acontece aqui, no Claude Code.

## O projeto em uma frase

Plataforma da **KeroSeg** para conduzir a eleição da CIPA (NR-5) das empresas clientes dela: a empresa manda um link, o funcionário vota pelo celular com voto secreto, o RH acompanha quem falta votar e o resultado sai para todos quando o prazo acaba.

## Quem é quem

- **KeroSeg** (o cliente): consultoria de Saúde e Segurança do Trabalho, fundada em 2018, diretor Cleiton Aguiar. Faz PGR, eSocial, treinamentos, PCMSO, perícias e ergonomia para empresas. A plataforma é mais um serviço que ela oferece. Detalhes em `docs/empresa.md`.
- **Empresas clientes da KeroSeg**: indústrias, transportadoras, obras. O RH ou o técnico de segurança delas acompanha a votação.
- **Funcionários das empresas clientes**: quem vota. Muitos são operadores, motoristas, soldadores; usam o celular e não têm paciência para telas complicadas.
- **Dono deste repositório**: desenvolve a plataforma para a KeroSeg (o cliente é irmão dele). O cliente pede as funções **aos poucos**, por etapas.

## Leia antes de mexer

| Arquivo | O que tem |
|---|---|
| `docs/requisitos.md` | O que o cliente pediu, por etapas; regras da NR-5; modelo de dados |
| `docs/empresa.md` | Quem é a KeroSeg, serviços, contato, tom de voz |
| `docs/identidade-visual.md` | Logos, cores (com hex), fontes, padrões visuais da empresa |
| `assets/marca/apresentacao-keroseg.pdf` | Apresentação institucional: a melhor referência do estilo visual |
| `assets/marca/keroseg-logo-*.jpg` | Logotipos horizontal, vertical e circular (JPEG, fundo claro) |
| `assets/referencias/` | Print da grade do Instagram @keroseg |

## Estado atual

Só existe o protótipo `prototipo/index.html`: um HTML único, sem build, com CSS e JS embutidos e dados de exemplo no `localStorage`. Telas:

- `#votar-e1` / `#votar-e2`: o link de votação de cada empresa (CPF + data de nascimento → cédula → confirmar → comprovante).
- `#empresa`: acesso do RH com CNPJ + chave. Mostra só quem votou e quem falta; resultado só depois do prazo.
- `#keroseg`: painel mínimo da KeroSeg. Define início e fim da votação, mostra link e chave.
- Faixa "Simular horário" no topo: demonstra antes, durante e depois do prazo. Só existe no protótipo.

O visual atual (verde `#0b6b3a`, amarelo `#ffc915`, Barlow) é **provisório**: foi feito antes de existir a marca.

## Regras que não podem quebrar

1. **Voto secreto.** Nada pode ligar um funcionário ao voto dele. `participacao` e `votos` ficam separados, sem coluna em comum, sem horário no voto, com ID aleatório e ordem embaralhada. Os dois são gravados juntos (`registrarVoto`).
2. **Uma pessoa, um voto.** Login com CPF + data de nascimento; quem já votou não vota de novo.
3. **Prazo.** Cada votação tem início e fim, definidos pela KeroSeg. Fora do período, não aceita voto e mostra a mensagem certa ("ainda não começou", "você já votou", "o período de votação acabou").
4. **Resultado só depois do prazo**, e aí visível para todos (KeroSeg, RH e funcionários). Antes disso, ninguém vê contagem nem parcial, nem o RH.
5. **O RH vê só o andamento**: quem votou, quem falta, participação geral e por setor. Nunca resultado por setor.
6. Desempate por tempo de serviço (NR-5).
7. A marca na tela é a da **KeroSeg**; na votação, o nome da **empresa cliente** aparece em destaque.
8. **Escopo por etapas.** Não adicionar telas nem funções que não estejam em `docs/requisitos.md` sem o dono do projeto pedir. O cliente já disse que não quer nada "sobrecarregado".

## Identidade visual (resumo; detalhes em `docs/identidade-visual.md`)

- **Base:** fundo claro `#F7F7F7`, cartões brancos, azul-marinho `#001C44` / `#081E4E` dominante, verde como segunda cor. Laranja `#FCA405` só como acento raro.
- **Botões e links:** azul KeroSeg `#014289`. Confirmar voto: verde `#2E7D1F`. Sucesso / "já votou": verde `#3DA531` em detalhes, `#2E7D1F` em texto.
- **Fonte:** Montserrat (títulos 700–800, texto 400–600). Títulos curtos em caixa alta, em duas cores (linha azul + linha verde) com a barrinha verde embaixo, como na apresentação.
- **Elementos da empresa:** ícones de traço em círculos brancos, painéis azul-marinho arredondados com borda verde à esquerda, uma faixa diagonal azul + verde como detalhe. Com moderação: é uma ferramenta, não um post de Instagram.
- **Logo:** sempre a imagem, nunca recriado com fonte. JPEG com fundo claro: no tema escuro, dentro de uma área clara.
- **Textos:** português do Brasil, frases curtas, tom direto e confiante da empresa ("Seu voto é secreto.", "Pronto, seu voto foi registrado."). Sem jargão na tela de quem vota.
- Celular primeiro (390px), também no tema escuro.
- Nada de cara de "feito por IA": sem gradiente roxo, sem emoji como ícone, sem texto de enchimento, sem cartões com borda em excesso, sem brilhos "tecnológicos" do material de marketing.

## Tarefa atual: aplicar a identidade da KeroSeg ao protótipo

1. Trocar a paleta provisória pelas cores da KeroSeg, nos temas claro e escuro.
2. Trocar Barlow / Barlow Condensed por Montserrat.
3. Colocar o logotipo real: horizontal no cabeçalho, vertical na entrada da votação e no "voto registrado", escudo recortado como favicon. Pode embutir as imagens em base64 ou referenciar `../assets/marca/` (o protótipo é aberto direto do disco).
4. Trazer os padrões da apresentação: títulos em duas cores com a barrinha verde, painel azul-marinho para os números de participação, ícones em círculo.
5. Colocar no rodapé o contato da KeroSeg e o slogan "Mais que conformidade. Segurança para crescer."
6. Revisar espaçamentos, hierarquia e textos de todas as telas, principalmente a votação no celular.
7. **Não mudar regras nem fluxos**: só aparência e textos.

Para conferir: abrir `prototipo/index.html` no navegador, testar as três telas em 390px e 1280px, temas claro e escuro, e usar "Simular horário" para ver antes, durante e depois do prazo. Comparar com a apresentação em PDF: a plataforma deve parecer da mesma empresa.

Se as skills de design (por exemplo `frontend-design`) estiverem instaladas, use-as no polimento visual.

## Fluxo de trabalho

- Antes de mexer, conferir `git status`, `git log --oneline -5` e o branch atual.
- Commits pequenos, mensagens em português no formato `tipo: descrição` (ex.: `fix: espaçamento da cédula no celular`).
- Mensagens de commit sem `Co-Authored-By: Claude` e sem `Claude-Session`.
- Não fazer push, deploy, migration nem Edge Function sem o dono do projeto pedir: preparar e passar os comandos.
- Não apagar arquivos de vez; perguntar quando depender de uma decisão do dono.
- Se uma mudança pedida conflitar com as regras acima (voto secreto, prazo, o que o RH pode ver), avisar antes de fazer.

## Depois (não fazer agora)

- Próximas etapas do cliente: painéis completos do RH e da KeroSeg, cadastro de empresas, funcionários e candidatos. Ele vai pedir aos poucos.
- Sistema real: Next.js + Supabase (Postgres com RLS separando cada empresa) + Vercel, reaproveitando as telas do protótipo. O modelo de dados está em `docs/requisitos.md`. A contagem de votos só pode ser lida depois do prazo, garantida no banco, e o horário do voto é conferido no servidor.
