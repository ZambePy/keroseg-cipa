# CLAUDE.md

Contexto para o Claude Code (e qualquer pessoa) que for mexer neste repositório. Todo o desenvolvimento acontece aqui, no Claude Code.

## O projeto em uma frase

Plataforma da **KeroSeg** para conduzir a eleição da CIPA (NR-5) das empresas clientes dela: a empresa manda um link, o funcionário vota pelo celular com voto secreto, o RH acompanha quem falta votar e o resultado sai para todos quando o prazo acaba.

## Quem é quem

- **KeroSeg** (o cliente): consultoria de Saúde e Segurança do Trabalho, fundada em 2018, diretor Tales Almeida. Faz PGR, eSocial, treinamentos, PCMSO, perícias e ergonomia para empresas. A plataforma é mais um serviço que ela oferece. Detalhes em `docs/empresa.md`.
- **Empresas clientes da KeroSeg**: indústrias, transportadoras, obras. O RH ou o técnico de segurança delas acompanha a votação.
- **Funcionários das empresas clientes**: quem vota. Muitos são operadores, motoristas, soldadores; usam o celular e não têm paciência para telas complicadas.
- **Dono deste repositório**: desenvolve a plataforma para a KeroSeg (o cliente é irmão dele). O cliente pede as funções **aos poucos**, por etapas.

## Leia antes de mexer

| Arquivo | O que tem |
|---|---|
| `docs/requisitos.md` | O que o cliente pediu, por etapas; regras da NR-5; modelo de dados |
| `docs/empresa.md` | Quem é a KeroSeg, serviços, contato, tom de voz |
| `docs/identidade-visual.md` | Logos, cores (com hex), fontes, padrões visuais da empresa |
| `docs/prompt-sistema-real.md` | Plano do sistema real: stack, banco, segurança do voto, design, fases |
| `docs/publicar.md` | Roteiro para publicar no Cloudflare (Workers pelo GitHub, DNS, e-mail), domínio no Registro.br, Supabase, Resend, variáveis e o que falta antes de divulgar |
| `docs/treinamentos.md` | Plataforma de treinamentos: rotas, regras e o que falta (banco, cadastro, aviso automático, ICP-Brasil) |
| `docs/handoff_2026-12-13_producao.md` | Estado da saída da demonstração: o que existe, decisões, o que falta e a lista de conferência da primeira eleição real |
| `docs/banco.md` | Banco da Fase 1: o que existe, como testar, como subir o Supabase local e o que falta verificar |
| `assets/marca/apresentacao-keroseg.pdf` | Apresentação institucional: a melhor referência do estilo visual |
| `assets/marca/keroseg-logo-*.jpg` | Logotipos horizontal, vertical e circular (JPEG, fundo claro) |
| `assets/referencias/` | Print da grade do Instagram @keroseg |

## Estado atual

O sistema real está em construção (Next.js 16 + Tailwind 4, na raiz, com `src/`). Ele já é **navegável de ponta a ponta com dados de demonstração** em memória (`src/lib/dados/mock.ts`), que seguem as mesmas regras do banco que vem na Fase 1:

| Rota | O que é |
|---|---|
| `/` | Site institucional da KeroSeg (pedido do dono, 12/12): hero, galpão interativo com as placas de risco (`galpao.tsx`), serviços, "Equipe o trabalhador" (jogo dos EPIs por serviço, `equipe-o-trabalhador.tsx`, regras em `src/lib/site/epi.ts`, sem API; conteúdo da NR-6 a revisar pela KeroSeg), diagnóstico rápido, como funciona, custo de ficar irregular, a KeroSeg, pacotes sem valor, dúvidas e pedido de orçamento pelo WhatsApp |
| `/setores`, `/treinamentos`, `/prazos`, `/glossario`, `/parceiros`, `/conteudo`, `/conteudo/[slug]` | Páginas internas do site (pedido do dono, 12/12). Textos em `src/lib/site/conteudo.ts`; o conteúdo normativo ainda precisa da revisão da KeroSeg |
| `/privacidade` | Política de privacidade: **rascunho do desenvolvedor**, falta revisão da KeroSeg (razão social, CNPJ, encarregado) |
| `/cipa` | Apresentação da plataforma, com a cédula funcionando dentro de um celular; usa a casca do site (`CascaSite`) |
| `/entrar` | Login por e-mail (link mágico, simulado) + atalhos de demonstração para RH e KeroSeg |
| `/v/[token]` | Votação do eleitor: entrada (CPF + nascimento), cédula, confirmação, comprovante; antes do início, depois do fim e link inválido |
| `/painel`, `/painel/etapas`, `/painel/divulgacao`, `/painel/candidatos`, `/painel/resultado`, `/painel/ajuda` | Painel da empresa (RH): andamento, roteiro da eleição, divulgação, candidatos, resultado só depois do fim e ajuda |
| `/admin/pedidos` | KeroSeg: pedidos que chegaram pelos formulários do site (pedido do dono, 12/12) |
| `/admin/empresas/[id]/funcionarios` | KeroSeg: importar planilha CSV (prévia e erro por linha), incluir, editar e desativar. Regras em `src/lib/cadastro/funcionarios.ts`. Na página da empresa: criar eleição e gerenciar candidatos (só antes de abrir) |
| `/painel/perfil`, `/admin/perfil` | Perfil de quem usa o painel: nome, foto, tema e sair; o RH vê a empresa só para leitura. Tela em `src/components/perfil/`, ações em `src/app/(app)/imagens-acoes.ts` |
| `/admin/empresas/nova` | KeroSeg: cadastro de empresa (CNPJ validado no servidor, auditoria). Só grava com o banco ligado. Regras em `src/lib/cadastro/empresa.ts` |
| `/admin`, `/admin/empresas/[id]`, `/admin/eleicoes` | KeroSeg: empresas, período (trava quando abre), link + QR code, candidatos, andamento, resultado |
| `/t/[token]`, `/certificado/[codigo]` | Plataforma de treinamentos (pedido do dono, 12/12): presença pelo QR code, avaliação no celular e certificado. **Só demonstração, sem banco** |
| `/painel/treinamentos`, `/admin/treinamentos` (e `/[id]`) | Treinamentos: painel de vencimentos do RH; turmas, QR da sala e fase da turma para a KeroSeg |
| `/design` | Sistema de design (só em desenvolvimento) |

Links de demonstração: `/v/boa-vista-2026` (aberta), `/v/rio-claro-2026` (agendada), `/v/vale-verde-2026` (encerrada). Os votos de demonstração voltam ao seed quando o servidor reinicia.

O protótipo `prototipo/index.html` continua como referência de fluxos e textos até a Fase 5.

### Onde cada coisa está

- `src/lib/dados/` tipos, seed e os dois repositórios. As telas importam só de `@/lib/dados` (`index.ts`), que usa o banco (`supabase.ts`) quando `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `CPF_HMAC_SECRET` existem, e a demonstração (`mock.ts`) quando não. Todas as funções são assíncronas.
- `supabase/` migrations e `seed.sql` (gerado por `npm run db:seed-sql`). **Aplicadas no projeto Supabase `kerosegg` (id `bewahpngnxhdvtxyxvhi`, São Paulo) em 12/12:** pedidos do site, banco da Fase 1 e campos de cadastro. O seed de exemplo **não** foi aplicado: o banco real está vazio. Tipos gerados em `src/lib/supabase/tipos-banco.ts`. As regras do banco são testadas com Postgres embutido (`tests/unit/banco.test.ts`, `repositorio-banco.test.ts`). Detalhes em `docs/banco.md`.
- `src/lib/sessao.ts` quem está logado no painel e a sessão do eleitor (httpOnly, escopo `/v/[token]`). **Com o banco ligado o login é real** (Supabase Auth, link mágico; o papel vem de `perfis`; ninguém se cadastra sozinho). Sem o banco, vale o cookie de papel da demonstração e os atalhos do `/entrar`.
- `src/lib/supabase/` `servidor.ts` (sessão de quem está logado, chave pública), `admin.ts` (chave de serviço, só no servidor) e `tipos-banco.ts`. `src/app/auth/confirmar/route.ts` recebe o link do e-mail.
- `src/proxy.ts` protege `/painel` (RH) e `/admin` (KeroSeg): sessão do Supabase com o banco ligado, cookie de papel na demonstração.
- `src/components/ui/` base no padrão shadcn, customizada; `src/components/shell/` casca do painel (barra lateral, pílulas, blocos do grid); `src/components/votacao/`, `painel/`, `resultado/`, `inicio/`, `marca/`.
- `src/styles/globals.css` tokens, tema claro/escuro e as utilidades de movimento (`entra`, `liftable`, `pressable`, `desenha`).
- **Votação, detalhes de marca (pedido do dono, 12/12):** o comprovante é um canhoto branco com o carimbo "VOTOU" (`src/components/votacao/comprovante.tsx`, animação em CSS puro) e a confirmação usa o código de cores da urna: verde confirma, laranja corrige.
- **Painel da empresa / RH (pedido do dono, 12/12):** barra lateral com rótulos e seis seções: Visão geral (`/painel`), Etapas, Divulgação, Candidatos, Resultado e Ajuda (`/painel/*`). A visão geral tem a trilha da eleição (`trilha-eleicao.tsx`), o quadro de presença com uma ficha por funcionário (`quadro-presenca.tsx`; a marca da metade é só referência da NR-5, quem decide é a KeroSeg) e o bloco "o que fazer agora" (`agora.tsx`). Etapas é um checklist guardado no aparelho (localStorage); Divulgação tem mensagens prontas e o cartaz com QR para imprimir. Animações com `motion` (LazyMotion ligado em `CascaPainel`). Textos em `src/lib/painel-conteudo.ts`: **conteúdo normativo da NR-5 ainda sem revisão da KeroSeg**. O RH continua sem ver contagem de votos.
- **Treinamentos (pedido do dono, 12/12):** `src/lib/treinamentos/` (tipos, `cursos.ts`, `mock.ts` com as regras, `index.ts` é a porta), telas em `src/components/treinamento/`. Demonstração: `/t/boa-vista-nr35`. Sem banco, sem cadastro de turma, sem aviso automático e sem assinatura ICP-Brasil; conteúdo dos cursos e perguntas **sem revisão da KeroSeg**. Detalhes em `docs/treinamentos.md`.
- **Pedidos do site:** os formulários (orçamento, turma, parceria) abrem o WhatsApp e, em paralelo, a server action `registrarPedido` (`src/app/(publico)/acoes.ts`) guarda o pedido e avisa por e-mail (`src/lib/site/pedidos.ts`). Sem Supabase, guarda em `.dados/pedidos.jsonl` (fora do git; só no computador, não funciona no Cloudflare Workers). Com Supabase, grava em `pedidos_site` (migration `supabase/migrations/20261212120000_pedidos_site.sql`, **ainda não aplicada**). O e-mail sai pelo Resend só com `RESEND_API_KEY`, `PEDIDOS_EMAIL_DE` e `PEDIDOS_EMAIL_PARA` no `.env.local`.
- **Site publicado:** `src/app/robots.ts` e `sitemap.ts` (só o site institucional, e só com `SITE_INDEXAVEL=1`), `opengraph-image.png` (imagem do link no WhatsApp; arquivo fixo desde 17/12, porque gerar a imagem no Worker pesava 1,5 MB a mais; o gerador antigo, `opengraph-image.tsx`, está em `_para_apagar/`) e `not-found.tsx` (404). O endereço público vem de `src/lib/site/base-url.ts`.
- `src/lib/site/` dados e regras do site: `diagnostico.ts` (regra do diagnóstico rápido, com teste), `conteudo.ts`, `contato.ts`, `meta.ts`.
- `src/components/site/` site institucional: `casca-site.tsx` (casca de todas as páginas), navbar, hero, seções, `fundo-vivo.tsx` e `movimento.tsx` (animações com a biblioteca `motion`, via `LazyMotion`).
- **Fundo:** o tema **escuro é o padrão** (azul-marinho da marca). Por decisão do dono (12/12), **todas as telas têm fundo liso, sem aurora** (votação, site, `/cipa`, painéis e login); o site usa o `FundoVivo` (faixas diagonais da marca em cor cheia, animadas com `motion`). O hero do site fica só com a cor lisa, sem efeito próprio (decisão do dono, 12/12). O site usa um azul mais calmo que o da plataforma (bloco `.site` no fim de `globals.css`). O componente `FundoMarca` (`src/components/marca/fundo-marca.tsx`) continua no repositório, sem uso. "claro" e "sistema" ficam disponíveis pelo seletor de tema (`localStorage keroseg-tema`).

### Hospedagem: Cloudflare Workers (17/12)

- O app inteiro (site e plataforma) roda num Worker só, pelo adaptador **OpenNext** (`@opennextjs/cloudflare`). Configuração em `wrangler.jsonc` (nome `keroseg`, `nodejs_compat`, sem variáveis no arquivo: ficam no painel da Cloudflare, com `keep_vars`) e `open-next.config.ts`.
- `npm run preview` monta e abre o app como no Cloudflare (`localhost:8787`); `npm run deploy` publica. **No Windows o adaptador não é garantido**: o build de produção roda no Workers Builds (Linux), ligado ao GitHub. Ver `docs/publicar.md`.
- Páginas geradas no build saem dos arquivos estáticos do Worker (cache `static-assets`, sem R2 nem KV). Não há revalidação por tempo; se um dia houver ISR, trocar por cache em R2.
- `next.config.ts` tem `images.unoptimized`: a otimização de imagem no Workers exigiria o Cloudflare Images (cobrado). Os únicos `next/image` são os logos de `public/marca`.
- Next fixado em **16.5.3** (o adaptador pede 16.5.2 ou mais). O `src/proxy.ts` roda no modo de middleware Node, que o adaptador marca como experimental; os testes de ponta a ponta da demonstração passaram no Worker local (17/12).
- Tamanho do Worker em 17/12: cerca de 9,6 MB, 2,1 MB compactado. No plano gratuito cada acesso tem 10 ms de processamento; por isso a recomendação é o Workers Paid (US$ 5/mês).
- `NEXT_PUBLIC_*` entram no código na hora do build: no Workers Builds elas precisam estar nas variáveis de **build**, além das variáveis do Worker.

### Imagens (13/12)

- Logo da empresa (enviada pela KeroSeg na página da empresa; aparece na votação e nos cartões) e foto do perfil. O navegador reduz para 512 px (`enviar-imagem.tsx`), o servidor confere os bytes (`src/lib/cadastro/imagem.ts`) e guarda no bucket público `imagens` do Supabase Storage (`src/lib/arquivos.ts`).
- O bucket vem da migration `20261213130000_imagens.sql`, aplicada no `kerosegg` em 13/12.
- A logo do cliente fica sobre um quadrado branco (`MarcaEmpresa`); a regra de "sem plaquinha branca" é da marca KeroSeg.

- **Sessão do eleitor no aparelho (13/12):** a cédula só abre para quem acabou de entrar naquela tela (`src/components/votacao/porta-sessao.tsx`). Reabrir o link ou recarregar com uma sessão ainda válida pede CPF e nascimento de novo, para ninguém votar no lugar de quem largou o celular na cédula.
- A logo da empresa é guardada na proporção dela (não num quadrado) e aparece com altura fixa.

### Teste local (13/12)

- `node scripts/dados-de-teste.mjs criar|apagar` cria ou apaga uma empresa fictícia com 15 funcionários, eleição aberta e um RH de teste; grava `TESTE-LOCAL.md` (fora do git). `--minutos N` cria uma eleição que fecha logo, para ver o resultado.
- `node scripts/acesso.mjs <email> [keroseg | rh <cnpj>]` imprime um link de acesso de uso único, sem e-mail (e cria a conta, se preciso). Só na máquina do desenvolvedor.
- `docs/prompt-teste-desktop.md` é o roteiro de teste de ponta a ponta com gravação de vídeo.
- `npm run test:e2e` com o app rodando: com o banco ligado roda `tests/e2e/banco.spec.ts` (cria as próprias empresas com CNPJ próprio e apaga no fim; apoio em `tests/e2e/apoio-banco.ts`) e pula os testes da demonstração; sem o banco, o contrário.
- Migration `20261213120000_suplentes_no_resultado.sql` (resultado respeita `eleicoes.suplentes`, e os suplentes travam quando a votação abre): aplicada no `kerosegg` em 13/12.

## Regras que não podem quebrar

1. **Voto secreto.** Nada pode ligar um funcionário ao voto dele. `participacao` e `votos` ficam separados, sem coluna em comum, sem horário no voto, com ID aleatório e ordem embaralhada. Os dois são gravados juntos (`registrarVoto`).
2. **Uma pessoa, um voto.** Login com CPF + data de nascimento; quem já votou não vota de novo.
3. **Prazo.** Cada votação tem início e fim, definidos pela KeroSeg. Fora do período, não aceita voto e mostra a mensagem certa ("ainda não começou", "você já votou", "o período de votação acabou").
4. **Resultado só depois do prazo**, e aí visível para todos (KeroSeg, RH e funcionários). Antes disso, ninguém vê contagem nem parcial, nem o RH.
5. **O RH vê só o andamento**: quem votou, quem falta, participação geral e por setor. Nunca resultado por setor.
6. Desempate por tempo de serviço (NR-5).
7. A marca na tela é a da **KeroSeg**; na votação, o nome da **empresa cliente** aparece em destaque. O logo é sempre a imagem com fundo transparente (`public/marca/`), nunca dentro de uma plaquinha branca; sobre fundo escuro usa-se a versão `-escuro.png`.
8. **Escopo por etapas.** Não adicionar telas nem funções que não estejam em `docs/requisitos.md` sem o dono do projeto pedir. O cliente já disse que não quer nada "sobrecarregado".

## Identidade visual (resumo; detalhes em `docs/identidade-visual.md`)

- **Base (decisão do dono, 06/12, revista em 12/12):** tema escuro por padrão: azul-marinho `#061430` liso em todas as telas (sem gradiente nem aurora; ver "Fundo" acima), cartões `#0E2347`. O tema claro (`#EDF1F8` azulado, cartões brancos) continua existindo, também liso. Nada de fundo branco liso. Laranja `#FCA405` só como acento raro.
- **Botões e links:** azul KeroSeg `#014289`. Confirmar voto: verde `#2E7D1F`. Sucesso / "já votou": verde `#3DA531` em detalhes, `#2E7D1F` em texto.
- **Fonte:** Montserrat (títulos 700–800, texto 400–600). Títulos curtos em caixa alta, em duas cores (linha azul + linha verde) com a barrinha verde embaixo, como na apresentação.
- **Elementos da empresa:** ícones de traço em círculos brancos, painéis azul-marinho arredondados com borda verde à esquerda, uma faixa diagonal azul + verde como detalhe. Com moderação: é uma ferramenta, não um post de Instagram.
- **Logo:** sempre a imagem, nunca recriado com fonte, sempre com fundo transparente; sobre fundo escuro, a versão `-escuro.png`.
- **Textos:** português do Brasil, frases curtas, tom direto e confiante da empresa ("Seu voto é secreto.", "Pronto, seu voto foi registrado."). Sem jargão na tela de quem vota.
- Celular primeiro (390px), também no tema escuro.
- Nada de cara de "feito por IA": sem gradiente roxo, sem emoji como ícone, sem texto de enchimento, sem cartões com borda em excesso, sem brilhos "tecnológicos" do material de marketing.

## Tarefa atual: sistema real

Construir a versão real (Next.js + Supabase, publicada no Cloudflare Workers) seguindo **`docs/prompt-sistema-real.md`**, uma fase por vez, parando no fim de cada fase para revisão. Esse documento tem a stack, o banco com RLS e as funções do voto, a direção de design, as fases e as decisões a confirmar com o dono do projeto.

A Fase 0 entregou as telas inteiras com dados de demonstração (ver "Estado atual"), a pedido do dono. A **Fase 1** (banco) está escrita e testada, mas ainda não rodou num Supabase de verdade: este computador não tem Docker (ver `docs/banco.md`). Sem as chaves no ambiente, o app segue com os dados de demonstração. Hospedagem decidida pelo dono (17/12, substitui a de 12/12, que era na Vercel): domínio no **Registro.br** (`keroseg.com.br` já tem dono; o nome está a definir), DNS e site na **Cloudflare** (Workers, pelo adaptador OpenNext; ver "Hospedagem" acima), código no **GitHub**, banco no **Supabase** e e-mail pelo **Resend**; o domínio e a caixa de e-mail da empresa ainda não existem. Decisões já tomadas pelo dono: resultado **público pelo link**; participação mínima da NR-5 **mostrada pelo sistema e decidida pela KeroSeg**; banco de desenvolvimento no **Supabase local** (Docker).

Referência visual aprovada pelo dono: grid "bento" com cartões brancos sem borda e cantos de 20 px, barra lateral azul-marinho arredondada com o item ativo encaixado, abas em pílula, um bloco escuro e um bloco azul por tela, número grande com rótulo pequeno, tudo entrando com uma sequência curta ao carregar.

Se as skills de design estiverem instaladas (`impeccable`, `emil:emil-design-eng`), use-as na direção e no acabamento da interface.

## Fluxo de trabalho

- Antes de mexer, conferir `git status`, `git log --oneline -5` e o branch atual.
- Commits pequenos, mensagens em português no formato `tipo: descrição` (ex.: `fix: espaçamento da cédula no celular`).
- Mensagens de commit sem `Co-Authored-By: Claude` e sem `Claude-Session`.
- Não fazer push, deploy, migration nem Edge Function sem o dono do projeto pedir: preparar e passar os comandos.
- Não apagar arquivos de vez; perguntar quando depender de uma decisão do dono.
- Se uma mudança pedida conflitar com as regras acima (voto secreto, prazo, o que o RH pode ver), avisar antes de fazer.

## Depois (não fazer agora)

- Próximas etapas do cliente: painéis completos do RH e da KeroSeg e o que mais ele pedir. Ele vai pedir aos poucos.
