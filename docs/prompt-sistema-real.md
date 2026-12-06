# Prompt: sistema real da eleição da CIPA KeroSeg

> Como usar: no Claude Code, na pasta do projeto, peça
> **"Leia docs/prompt-sistema-real.md e execute a Fase 0. Pare no fim de cada fase e me mostre o resultado."**
> Uma fase por vez. Não pule fases.

---

## Contexto

Você vai transformar o protótipo `prototipo/index.html` (HTML único com `localStorage`) no sistema real da plataforma de eleição da CIPA da **KeroSeg**. Antes de começar, leia:

- `CLAUDE.md`: regras que não podem quebrar e fluxo de trabalho;
- `docs/requisitos.md`: escopo da etapa 1, regras da NR-5 e modelo de dados;
- `docs/empresa.md` e `docs/identidade-visual.md`: quem é a KeroSeg, tom de voz, cores, fontes, logos;
- `prototipo/index.html`: os fluxos e textos validados. **O protótipo é a especificação de comportamento, não de visual.**

O resultado precisa ser um sistema que a KeroSeg use com clientes reais: seguro, auditável e com uma interface de produto profissional. O visual do protótipo não é referência de qualidade. Ele deve ser refeito do zero, seguindo a seção "Direção de design".

---

## Stack

| Camada | Escolha | Observação |
|---|---|---|
| Framework | **Next.js** (App Router, TypeScript estrito, Server Components + Server Actions) | Versão estável atual |
| Estilo | **Tailwind CSS** + tokens da marca em CSS variables | Sem CSS-in-JS |
| Componentes | **shadcn/ui** (Radix) como base, **customizado** para a marca | Nunca deixar com cara de shadcn padrão |
| Ícones | **Lucide**, traço 1.75 | Sem emoji como ícone |
| Formulários | React Hook Form + **Zod** (mesmo schema no cliente e no servidor) | |
| Banco e auth | **Supabase** (Postgres, Auth, RLS) com `@supabase/ssr` | |
| Datas | `date-fns` + `date-fns-tz`, fuso **America/Sao_Paulo** | Banco sempre em `timestamptz` |
| Toasts | Sonner | |
| Animação | CSS e `motion` só onde agrega (ver design) | |
| Testes | **Vitest** (regras e validações) + **Playwright** (fluxos de ponta a ponta) | |
| Deploy | **Vercel** (app) + Supabase (projeto em São Paulo, `sa-east-1`) | |
| Gerenciador | pnpm | |

Estrutura de pastas (na raiz do repositório, mantendo `docs/`, `assets/` e `prototipo/`):

```
src/
  app/
    (publico)/v/[token]/        # votação pelo link da eleição
    (auth)/entrar/              # login KeroSeg e RH
    (rh)/painel/                # acesso da empresa
    (keroseg)/admin/            # painel KeroSeg
    api/                        # só se uma Server Action não servir
  components/ui/                # shadcn customizado
  components/                   # componentes do produto (Cedula, MedidorParticipacao, ...)
  lib/                          # supabase clients, cpf, datas, validações zod
  styles/
supabase/
  migrations/                   # SQL versionado
  seed.sql                      # dados de exemplo iguais aos do protótipo
tests/
  unit/  e2e/
public/marca/                   # logos (copiar de assets/marca/*-recorte.png e keroseg-escudo.png)
```

---

## Perfis e autenticação

| Perfil | Como entra | Pode |
|---|---|---|
| KeroSeg (admin) | Supabase Auth, e-mail + link mágico (ou senha) | Tudo de todas as empresas |
| RH / segurança do trabalho da empresa cliente | Supabase Auth, e-mail + link mágico, **convidado pela KeroSeg** | Ver o andamento da própria empresa; ver o resultado depois do prazo |
| Funcionário (eleitor) | **Sem conta.** CPF + data de nascimento no link da eleição | Votar uma vez; ver o resultado depois do prazo |

Tabela `perfis (user_id → auth.users, papel 'keroseg'|'rh', empresa_id null para keroseg)`. O papel e a empresa vêm do banco, nunca do cliente.

**Mudança em relação ao protótipo:** o login do RH por CNPJ + chave vira **e-mail convidado**, porque é individual, revogável e auditável. Ver "Decisões a confirmar".

### Sessão do eleitor

1. Server Action recebe `token da eleição + CPF + nascimento`, valida com Zod e chama a função `iniciar_votacao` no banco.
2. Se conferir e a pessoa ainda não votou, o banco devolve um **ID de sessão de voto** de uso único, válido por **15 minutos**.
3. O app guarda esse ID num cookie `httpOnly`, `secure`, `sameSite=strict`, com escopo `/v/[token]`.
4. `registrar_voto` consome a sessão. Depois disso ela não vale mais.

### Proteção contra tentativa e erro

Com o CPF de um colega, alguém poderia tentar datas de nascimento até acertar. Por isso:

- tabela `tentativas_acesso (eleicao_id, cpf_hash, ip_hash, criado_em, sucesso)`;
- **5 falhas por CPF em 15 minutos** bloqueiam aquele CPF por 15 minutos, e **20 falhas por IP** bloqueiam o IP;
- a mensagem de erro é sempre a mesma ("CPF ou data de nascimento não conferem"), sem dizer qual dos dois está errado nem se o CPF existe;
- o bloqueio também fica registrado para o RH ver ("3 bloqueios hoje"), sem mostrar CPF.

---

## Banco de dados

Tudo em `supabase/migrations/`. **RLS ligado em todas as tabelas.** As funções que mexem em voto são `security definer`, com `search_path` fixo, e são o **único** caminho de escrita.

```sql
empresas      (id uuid pk, razao_social text, cnpj text unique, criada_em timestamptz)
perfis        (user_id uuid pk → auth.users, papel text check in ('keroseg','rh'), empresa_id uuid null → empresas)
funcionarios  (id uuid pk, empresa_id → empresas, nome text, cpf_hash text, cpf_final text,   -- ex.: '***.870-26'
               nascimento date, setor text, funcao text, admissao date,
               unique (empresa_id, cpf_hash))
eleicoes      (id uuid pk, empresa_id → empresas, token text unique,   -- 12+ caracteres aleatórios, vai no link
               inicio timestamptz, fim timestamptz check (fim > inicio), titulares int,
               encerrada_embaralhada boolean default false)
candidatos    (id uuid pk, eleicao_id → eleicoes, funcionario_id → funcionarios, apelido text,
               unique (eleicao_id, funcionario_id))
participacao  (eleicao_id → eleicoes, funcionario_id → funcionarios, dia date,   -- só a data, sem hora
               primary key (eleicao_id, funcionario_id))
votos         (id uuid pk default gen_random_uuid(), eleicao_id → eleicoes, candidato_id uuid null)  -- null = branco
               -- SEM funcionario, SEM cpf, SEM created_at, SEM sequência
sessoes_voto  (id uuid pk, eleicao_id, funcionario_id, expira_em timestamptz, usada boolean)
tentativas_acesso (...)  -- ver acima
auditoria     (id, quando timestamptz, autor uuid null, acao text, detalhe jsonb)   -- nunca CPF + candidato juntos
```

**CPF e LGPD:** não guardar o CPF em texto. Guardar `cpf_hash = HMAC-SHA256(cpf, segredo do servidor)` para o login e `cpf_final` só para exibir. O segredo fica em variável de ambiente (`CPF_HMAC_SECRET`), nunca no banco nem no cliente.

### Funções (RPC)

- `iniciar_votacao(token, cpf_hash, nascimento, ip_hash)` → `{ sessao_id, nome, empresa, candidatos }` ou um erro genérico. Confere o período com `now()` do banco (**nunca o relógio do celular**), aplica o limite de tentativas e confere se a pessoa já votou.
- `registrar_voto(sessao_id, candidato_id | null)` → `comprovante`. **Numa única transação:** valida a sessão (existe, não usada, não expirada), valida `now()` entre `inicio` e `fim`, valida que o candidato é desta eleição, insere `participacao` (a chave primária impede voto duplo), insere `votos`, marca a sessão como usada. Devolve um código de comprovante aleatório que **não** fica gravado junto ao voto.
- `andamento(eleicao_id)` → lista de quem votou e de quem falta, com setor, função e data. Só para `keroseg` ou para o `rh` da empresa.
- `resultado(eleicao_id)` → contagem por candidato, brancos, total, participação, titulares e suplentes, com desempate por `admissao`. **Retorna erro se `now() < fim`.** Para quem vota, pode ser chamada pelo `token` sem login, também só depois do fim.
- `embaralhar_votos(eleicao_id)` → depois do fim, reescreve os votos da eleição em ordem aleatória (`insert ... select ... order by random()` numa tabela nova + troca), para apagar qualquer rastro físico de ordem. Rodar automaticamente (pg_cron) ou na primeira chamada de `resultado` depois do fim.

### RLS (resumo)

- `votos`: **nenhum `select`** para nenhum papel. A contagem sai só por `resultado()`.
- `participacao`: `select` só pela função `andamento()`.
- `funcionarios`, `candidatos`, `eleicoes`: `keroseg` lê e escreve tudo; `rh` lê só a própria empresa; o eleitor não lê nada direto (só via `iniciar_votacao`).
- `anon` só executa `iniciar_votacao`, `registrar_voto` e `resultado` (esta só depois do fim).

### Limite honesto do voto secreto

Dentro do sistema, ninguém (RH, KeroSeg, funcionário) consegue ligar uma pessoa ao voto dela. Quem tem **acesso de superusuário ao Postgres** durante a votação poderia, em tese, cruzar metadados internos das duas linhas gravadas na mesma transação. As mitigações são: acesso ao banco restrito ao dono do projeto, `embaralhar_votos()` assim que a votação fecha, e nenhum log com CPF e candidato juntos. Documente isso em `docs/seguranca.md`, em linguagem simples, para a KeroSeg poder explicar a um cliente.

---

## Telas (mesmo escopo da etapa 1)

Comportamento igual ao do protótipo; visual refeito.

1. **`/v/[token]` (eleitor, celular primeiro)**
   - Antes do início: tela "A votação começa em ...", com data, hora e um contador regressivo se faltar menos de 24 h.
   - Durante: entrada com CPF (máscara) + nascimento (máscara dd/mm/aaaa; teclado numérico), aviso curto de privacidade, botão "Entrar". Cédula: nome da empresa, "Olá, Nome", candidatos com **apelido em destaque**, nome completo e setor, mais "Votar em branco". Tela de confirmação. Tela "Voto registrado" com comprovante e a hora em que sai o resultado.
   - Mensagens: já votou; período encerrado; bloqueio por tentativas ("Muitas tentativas. Tente de novo em 15 minutos ou procure o RH.").
   - Depois do fim: resultado público (sem login).
2. **`/painel` (RH)**: cabeçalho com empresa e período; status (agendada, aberta, encerrada); participação geral em destaque e por setor; lista "Faltam votar / Já votaram / Todos" com busca por nome e filtro por setor; botão "Copiar lista de quem falta"; atualização automática a cada 30 s ou Supabase Realtime. Depois do prazo, o resultado no topo. **Nunca** contagem antes do fim.
3. **`/admin` (KeroSeg)**: lista de empresas com status da eleição e participação; página da empresa com período (início e fim), link da votação (copiar e QR code para imprimir e colar no mural da fábrica), convite de usuários do RH, participação e resultado depois do fim.
4. **Cadastro mínimo para operar** (ver "Decisões a confirmar"): criar empresa; importar funcionários por planilha CSV/XLSX com prévia e validação linha a linha (CPF inválido, data inválida, CPF repetido); cadastrar candidatos (escolher funcionário + apelido). Fica travado quando a votação começa.

---

## Direção de design

O frontend atual não está no nível que o cliente espera. Refaça com padrão de produto profissional. Se as skills estiverem instaladas, use **`impeccable`** para a direção e a revisão da interface e **`emil:emil-design-eng`** para o acabamento das interações. Revise cada tela com elas antes de dar a fase por terminada.

### Princípios

1. **Uma tarefa por tela no celular.** Quem vota é operador, soldador, motorista: ler pouco, tocar em alvos grandes, sem rolagem desnecessária. Referência de sensação: app de banco bem-feito (Nubank, Inter), não site institucional.
2. **Confiança acima de tudo.** É uma eleição: o visual precisa passar seriedade e transparência. Nada piscando, nada "gamificado".
3. **A marca está presente, não gritando.** Logo no topo, azul-marinho como estrutura, verde para sucesso, laranja só para aviso.
4. **Painéis são ferramentas de dados.** Hierarquia clara: o número que importa grande, a lista organizada, nenhuma decoração.

### Tokens

Use as cores de `docs/identidade-visual.md` como tokens semânticos, não como cores soltas:

```
--background  #F7F7F7   / escuro #061430
--surface     #FFFFFF   / escuro #0E2347
--foreground  #081E4E   / escuro #EAF0F8
--muted       #5B6B87   / escuro #9FB3CE
--border      #DCE3EC   / escuro #1F3C68
--brand       #001C44   (estrutura: cabeçalho do painel, blocos de destaque)
--primary     #014289   / escuro #3B82D6   (botões, links, foco)
--success     #2E7D1F   / escuro #55C244   (confirmar voto, "já votou")
--warning     #FCA405   (só aviso; texto escuro sobre ele)
--danger      #B42318   / escuro #FF8A7E
```

- **Tipografia:** Montserrat para títulos (600–800) e **Inter** para texto, números de tabela e formulários (`font-variant-numeric: tabular-nums` em números). Escala: 14 / 16 / 18 / 24 / 32 / 48. Corpo nunca abaixo de 16 px no celular.
- **Espaçamento:** escala de 4 px (4, 8, 12, 16, 24, 32, 48, 64). Raio: 8 px em campos e botões, 16 px em cartões e painéis.
- **Alvos de toque:** mínimo 48 px de altura na votação, 44 px nos painéis.
- **Sombras:** só duas (cartão e elevação de diálogo), suaves e azuladas (`rgba(0,28,68,…)`).

### Padrões da marca a usar (com moderação)

- Títulos de seção do painel e da página inicial em duas cores (linha azul-marinho + linha verde), com a barrinha verde embaixo, como na apresentação. **Não** usar na cédula.
- Bloco azul-marinho com borda verde à esquerda para o número de participação.
- Ícones de traço dentro de círculos claros para estados (relógio = agendada, urna = aberta, troféu = resultado).
- Uma única faixa diagonal azul + verde, como detalhe, no topo da tela "Voto registrado" ou no login.

### Telas que mais importam

- **Cédula:** cartões de candidato em lista vertical, cada um com avatar de iniciais (ou foto, se houver no futuro), apelido em 24 px semibold, nome em 14 px. Seleção com borda e fundo `--primary` claro, check animado (120–180 ms). Botão "Continuar" fixo no rodapé da tela, respeitando `safe-area-inset-bottom`.
- **Voto registrado:** o momento de fechamento. Check grande com animação curta (desenho do traço, cerca de 400 ms, desligada com `prefers-reduced-motion`), comprovante legível e copiável, frase clara de que o voto é secreto.
- **Painel do RH:** no topo, uma linha com status, período e participação (número grande + barra). Abaixo, a lista em tabela no desktop e em cartões no celular, com busca e filtro fixos no topo da lista.

### Movimento

Pouco e com propósito: transição entre passos da votação (deslize curto de 8–12 px + fade, 200 ms, `ease-out`), estados de hover/pressionado em botões e cartões, contagem da participação ao carregar. Nada de animação em listas grandes nem em teclado.

### Proibido

Gradiente roxo; glassmorphism; emoji como ícone; fotos de banco de imagem; brilhos e luzes "tecnológicas" do material de marketing; cartões com borda em tudo; texto de enchimento; componentes shadcn sem customização; títulos em caixa alta longos; cinza-azulado genérico como cor principal.

### Qualidade obrigatória

- WCAG 2.1 AA: contraste, foco visível, rótulos em todos os campos, erros anunciados (`aria-live`), navegação completa por teclado.
- Estados de carregamento (skeleton), vazio, erro e sem conexão em todas as telas.
- Testado em 360, 390, 768 e 1280 px, temas claro e escuro.
- Sem layout pulando (reservar espaço de imagens e números).

---

## Fases

Ao fim de cada fase: rodar lint, typecheck e testes, mostrar o que foi feito e **parar para o dono do projeto revisar**. Commits pequenos, em português, sem `Co-Authored-By`.

**Fase 0. Preparação**
- Criar o app Next.js na raiz (TypeScript, Tailwind, ESLint, `src/`), configurar shadcn/ui, fontes, tokens e tema claro/escuro.
- Copiar as logos recortadas para `public/marca/`, favicon a partir de `keroseg-escudo.png`.
- `.env.example` com `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CPF_HMAC_SECRET`, `NEXT_PUBLIC_APP_URL`.
- Página `/design` (só em desenvolvimento) mostrando tokens, tipografia, botões, campos, cartões e estados, para validar o visual antes das telas.

**Fase 1. Banco**
- Migrations com tabelas, RLS, funções e índices; `seed.sql` com as duas empresas e os funcionários do protótipo.
- Testes das regras no banco: não vota duas vezes; não vota fora do período; `resultado()` falha antes do fim; `rh` não vê outra empresa; `anon` não lê `votos` nem `participacao`.
- **Não aplicar migration no Supabase remoto sem pedir.** Preparar e passar os comandos.

**Fase 2. Votação (`/v/[token]`)**
- Todo o fluxo do eleitor, com limite de tentativas e todos os estados.
- Playwright: fluxo completo, voto duplo, fora do prazo, bloqueio por tentativas, celular 390 px.

**Fase 3. Painel do RH**
- Login por link mágico, andamento, busca, filtro, copiar lista, atualização automática, resultado depois do prazo.

**Fase 4. Painel KeroSeg + cadastro mínimo**
- Empresas, período da eleição, link + QR code, convite do RH, importação de funcionários, candidatos, travamento quando a votação abre.

**Fase 5. Acabamento**
- Revisão de design com as skills, acessibilidade, estados de erro, desempenho, textos (tom da KeroSeg, sem jargão para o eleitor), `docs/seguranca.md`.

**Fase 6. Publicação**
- Projeto Supabase de produção em `sa-east-1`, variáveis na Vercel, domínio (sugestão: `cipa.keroseg.com.br`), checklist de lançamento. **Deploy só quando o dono pedir.**

---

## Migração do protótipo

- Copiar os **textos e regras**, não o código. `cpfDV`, `cnpjDV`, as máscaras e `apurar()` viram funções em `src/lib/` com testes em Vitest. A apuração de verdade fica no banco (`resultado()`).
- O "Simular horário" **não** vai para produção. Para testes, usar eleições do seed com períodos passados, atuais e futuros.
- O `prototipo/` continua no repositório como referência até a Fase 5 terminar; depois, perguntar se pode remover.
- Atualizar `README.md` com como rodar localmente, as variáveis de ambiente e os comandos do Supabase.

---

## Decisões a confirmar com o dono do projeto (perguntar antes da fase correspondente)

1. **Login do RH:** e-mail convidado com link mágico (recomendado) ou manter CNPJ + chave do protótipo?
2. **Cadastro de empresas, funcionários e candidatos:** o cliente ainda não pediu essas telas, mas sem elas ninguém consegue carregar os dados. Fazer o cadastro mínimo da Fase 4 ou importar por script no começo?
3. **Resultado para o eleitor:** público pelo link (como no protótipo) ou só para quem votou?
4. **Participação mínima da NR-5 (50% / 1/3 / qualquer número por dia):** o sistema controla ou fica com a KeroSeg?
5. **Domínio** e quem cria as contas de Supabase e Vercel (no nome da KeroSeg ou do desenvolvedor).

## Regras desta tarefa

- As regras do `CLAUDE.md` valem acima de tudo, principalmente voto secreto, prazo e o que o RH pode ver.
- Não adicionar funções fora deste documento e de `docs/requisitos.md` sem perguntar.
- Nenhum segredo no código ou em commit. Só em `.env.local` (no `.gitignore`).
- Se algo aqui estiver errado ou houver um jeito claramente melhor, avise antes de seguir por conta própria.
