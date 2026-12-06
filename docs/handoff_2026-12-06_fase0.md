# Handoff · Fase 0 ampliada (06/12/2026)

## O que existe agora

Plataforma navegável de ponta a ponta com dados de demonstração em memória. Ver a tabela de rotas em `CLAUDE.md` ("Estado atual").

Entregue além do plano original da Fase 0, a pedido do dono:
- página inicial de apresentação com a cédula ao vivo num celular;
- login com link mágico (simulado) e atalhos de demonstração;
- as três áreas (eleitor, RH, KeroSeg) funcionando sobre `src/lib/dados/mock.ts`.

## Decisões do dono já registradas

1. Resultado para o eleitor: **público pelo link** ("como um formulário anônimo, respeitando a NR-5").
2. Participação mínima da NR-5: **o sistema mostra, a KeroSeg decide** (entra na Fase 1 como campo da eleição + aviso no painel; ainda sem bloquear nada).
3. Banco de desenvolvimento: **Supabase local** (Docker Desktop).
4. Nome de demonstração da KeroSeg: **Tales Almeida** (trocado de Cleiton Aguiar em todo o app e nos docs).
5. Logo **sempre transparente**, sem plaquinha branca. Para fundo escuro existe `public/marca/keroseg-logo-*-escuro.png` (letras clareadas), provisório até o cliente mandar SVG.

Pendentes (perguntar antes da fase): login do RH por e-mail convidado vs CNPJ + chave (Fase 3); cadastro mínimo vs importação por script (Fase 4); domínio e titularidade das contas (Fase 6).

## Como o mock espelha o banco

`src/lib/dados/mock.ts` tem as mesmas funções que viram RPC no Postgres: `iniciarVotacao`, `registrarVoto`, `andamento`, `resultado`, `definirPeriodo`. Regras já aplicadas: participação e voto separados e gravados juntos; voto sem horário, inserido em posição aleatória; período pelo relógio do servidor; resultado só depois do fim; limite de 5 falhas por CPF e 20 por IP em 15 min; sessão de voto de uso único com 15 min.

Na Fase 1, `src/lib/dados/index.ts` deve escolher o repositório (mock se `NEXT_PUBLIC_SUPABASE_URL` vazio, Supabase caso contrário) e as páginas passam a importar daí. `MODO_DEMO` (`src/lib/demo.ts`) desliga sozinho os atalhos de demonstração.

## Armadilha conhecida

Em `confirmarVoto` (`src/app/(publico)/v/[token]/actions.ts`) **não** mexer em cookie nem chamar `revalidatePath`: qualquer um dos dois re-renderiza a página e a tela "Voto registrado" (estado do cliente) some. A sessão é consumida no servidor; ao recarregar, a página volta sozinha para a entrada.

## Testes

- `pnpm test`: 18 unitários (CPF, CNPJ, datas, status).
- `pnpm test:e2e`: 24 de ponta a ponta (fluxo do eleitor completo, voto duplo, erro genérico, agendada, encerrada, link inválido, RH sem contagem, RH não entra no admin, redirecionamentos, KeroSeg vê resultado). Os votos ficam em memória: depois de 8 execuções do teste de voto sem reiniciar `pnpm dev`, ele é pulado com aviso.

## Duas portas de entrada (dono, 06/12)

1. **Site principal da KeroSeg**: o cliente que tem empresa clica "acessar a plataforma" e cai em `/entrar` (ou direto no painel, se já estiver logado). O site pode mandar `?voltar=/painel`; `entrarComoDemo` só aceita caminhos internos permitidos para o papel. Na Fase 3 isso vira SSO/convite do Supabase Auth e o site da KeroSeg passa a linkar `https://cipa.keroseg.com.br/entrar`.
2. **Link direto** (`/v/[token]` para o eleitor; `/entrar` para RH e KeroSeg): abre na hora, sem passar pelo site.

## Skills de design usadas na revisão

`pbakaus/impeccable` (detector `npx impeccable detect <url>`), `Leonxlnx/taste-skill` (`consistency.mjs`) e `emilkowalski/skills` (revisão de movimento). O que foi corrigido com elas: contraste do texto secundário (`--muted` mais escuro, placeholders legíveis), foco visível em campos e em links sobre azul-marinho, alvos de 44 px e cabeçalho em 320 px, passos do "como funciona" sempre visíveis, uma seção por tela na página inicial com um visual do próprio produto em cada uma, um par de botões só, fechamento com contato, skip link e Open Graph. A intro não aparece para navegadores automatizados (`navigator.webdriver`), para testes e auditorias verem o hero direto.

Avisos que ficam de propósito: `overused-font` (Montserrat e Inter vêm da identidade da KeroSeg); `section-height`/`split-pair` do taste-skill (regras de site de marketing, não de ferramenta); `spill` nas manchas da aurora (decorativas, atrás de tudo).

## Fundo aurora em todas as telas (dono, 06/12)

O dono não gostou do fundo branco: pediu "um fundo meio aurora, com uma cor que dê mais destaque", em todas as telas. O que mudou:

- `src/components/tema/script-tema.ts`: o **escuro é o padrão**; `keroseg-tema` = `claro` ou `sistema` troca. `<html data-theme="dark">` no servidor.
- `src/app/layout.tsx`: `<FundoMarca tom="auto" intensidade="forte" className="fixed -z-10" />` no `<body>`, atrás de tudo. `tom="auto"` segue o tema com `dark:`.
- Página inicial, `CascaPainel` e `/v/[token]` perderam o `bg-background` para a aurora aparecer; o hero perdeu a aurora própria (agora é a global). `Bloco` claro ficou `bg-surface/90` (a aurora passa de leve) e o bloco escuro, no tema escuro, usa `primary-soft` com anel para não sumir no fundo. A coluna do formulário em `/entrar` tem `bg-background/80` para o formulário ficar calmo ao lado da aurora forte do painel esquerdo.
- Tema claro: `--background` passou a `#EDF1F8` (azulado) e a aurora clara ficou mais forte.
- `scripts/shots.mjs` e `tour.mjs` (fora do repo) forçam o tema por `localStorage`, já que `colorScheme` não decide mais.

Verificado: lint, typecheck, 18 unitários, 24 e2e, build. Screenshots em 390 e 1440 nos dois temas sem overflow nem erro no console. O teste das setas da cédula no projeto "celular" ganhou um `toPass` porque na primeira compilação do dev server a página ainda está hidratando.

## Skills no computador do dono

Instaladas (06/12) em `C:\Users\gabri\.claude\skills` e `~\.agents\skills` pelos scripts `instalar-skills.ps1/.cmd` da raiz: `impeccable` (hooks), `design-taste-frontend` e o pacote `emilkowalski/skills`. O instalador avisou que o scanner marca a `taste-skill` como risco (baixa fotos e lê páginas externas); o dono foi avisado. Os scripts ficam na raiz como ferramenta de setup.

## Próximo passo

Fase 1: `supabase init`, migrations com as tabelas, RLS e funções de `docs/prompt-sistema-real.md`, `seed.sql` gerado de `src/lib/dados/seed.ts`, testes das regras no banco. Preparar os comandos; o dono aplica.
