# Prompt para o Claude Code — KeroSeg CIPA: sair do modo demonstração e preparar para uso real

> Cole tudo abaixo da linha no Claude Code, aberto na pasta `keroseg-cipa`.

---

Você vai assumir o projeto **keroseg-cipa** (Next.js 16 + React 19 + TypeScript + Tailwind 4), a plataforma da KeroSeg para conduzir a eleição da CIPA (NR-5) das empresas clientes dela. Hoje tudo roda com **dados de demonstração em memória**. A sua tarefa é tirar os mocks e deixar o projeto **100% pronto para uso real**, ligado ao projeto **keroseg** no Supabase, sem mudar o visual nem as regras de negócio.

## 0. Antes de qualquer coisa

1. Leia nesta ordem: `CLAUDE.md`, `docs/handoff_2026-12-06_fase0.md`, `docs/requisitos.md`, `docs/prompt-sistema-real.md`, `docs/empresa.md`, `docs/identidade-visual.md`. As regras do `CLAUDE.md` valem acima de tudo, principalmente **voto secreto, prazo e o que o RH pode ver**.
2. Rode `git status`, `git log --oneline -5` e confira o branch. Se houver mudança não commitada, me mostre antes de mexer.
3. Rode `pnpm install` e `pnpm check` para ter a linha de base (lint, typecheck, testes).

## 1. Regras de trabalho (não negociáveis)

- **Commits pequenos**, em português, formato `tipo: descrição` (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `test:`). **Sem** `Co-Authored-By` e **sem** `Claude-Session` na mensagem.
- **Não faça push nem deploy.** Me passe os comandos.
- **Nenhum segredo no código nem em commit.** Só em `.env.local` (já no `.gitignore`). Mantenha o `.env.example` atualizado, sem valores.
- **Não apague arquivos de vez.** O que sair vai para `_para_apagar/` (crie a pasta e coloque-a no `.gitignore`), ou me pergunte.
- **Não adicione funções fora deste prompt sem me perguntar.** Se achar algo errado no plano ou um caminho claramente melhor, avise antes de seguir.
- Trabalhe **por etapas** (seção 4) e **pare no fim de cada uma** com o relatório da seção 7.
- Comandos para mim sempre em **PowerShell do Windows**.

## 2. Supabase: use o conector, projeto `keroseg`

- Use o **conector (MCP) do Supabase**. Se ele não estiver disponível nesta sessão, pare e me diga como conectar.
- Liste os projetos e encontre o **`keroseg`**. **Me mostre o nome, o id e a região e espere eu confirmar** antes de qualquer escrita. Nunca mexa em outro projeto.
- Antes de mudar o schema, inspecione o que já existe (tabelas, extensões, migrations).
- Migrations:
  - escreva cada migration como arquivo em `supabase/migrations/` (versionado no git);
  - **me mostre o SQL e espere meu ok** antes de aplicar no projeto `keroseg` pelo conector;
  - depois de aplicar, rode os *advisors* de segurança e desempenho e corrija o que apontarem.
- Gere os tipos TypeScript pelo conector e salve em `src/lib/supabase/tipos-banco.ts`.
- Pegue a URL do projeto e a chave publicável pelo conector e me diga **quais variáveis colocar no `.env.local`**. A `SUPABASE_SERVICE_ROLE_KEY` e o `CPF_HMAC_SECRET` eu mesmo coloco: não os imprima, não os peça no chat e não os escreva em arquivo versionado.
- **Sem Edge Functions**, a menos que seja indispensável. Nesse caso, me pergunte primeiro. A lógica sensível fica em **funções Postgres (RPC)** com `security definer` e `search_path` fixo, chamadas pelo servidor do Next.
- **RLS ligado em todas as tabelas.** Nenhuma tabela de voto é acessível pelo cliente do navegador.

## 3. O que existe hoje (mapa dos mocks)

- `src/lib/dados/mock.ts`: camada de dados em memória (`globalThis.__keroseg_mock`) que imita as RPCs planejadas: `iniciarVotacao`, `registrarVoto`, `andamento`, `resultado`, `definirPeriodo`, limite de tentativas e sessão de voto.
- `src/lib/dados/seed.ts`: três empresas fictícias (`boa-vista-2026` aberta, `rio-claro-2026` agendada, `vale-verde-2026` encerrada), funcionários com CPFs de teste gerados por `cpfDeTeste()`, e `eleitoresDeTeste(token)`.
- `src/lib/dados/tipos.ts`: tipos de domínio. Mantenha os nomes, porque as telas dependem deles.
- `src/lib/demo.ts` e `MODO_DEMO = !process.env.NEXT_PUBLIC_SUPABASE_URL`.
- `src/lib/sessao.ts`: usuários fixos de demonstração (KeroSeg "Tales Almeida", RH "Maria Aparecida Santos") e o cookie `keroseg-demo-papel`.
- `src/app/(auth)/entrar/`: login por link mágico **simulado** e os botões "entrar como RH / KeroSeg" (`entrarComoDemo`).
- `src/app/(publico)/v/[token]/`: o bloco "Demonstração: entrar como um funcionário", que lista CPFs e datas de nascimento de teste.
- `src/app/(publico)/page.tsx`: link "Votação de exemplo" e o celular de demonstração do hero (este é só ilustrativo e **fica**).
- Página `/design` (vitrine de componentes): tire da produção (mova para `_para_apagar/` ou proteja para rodar só em desenvolvimento; me diga qual escolheu).
- Testes: `tests/unit/*` (18) e `tests/e2e/*` (24), hoje apoiados no mock.

## 4. Etapas

### Etapa 1 — Banco e segurança

Modelagem (ajuste os nomes ao português do projeto):

- `empresas`: razão social, nome fantasia, **CNPJ (único, só dígitos, com dígitos verificadores validados)**, endereço resumido (cidade/UF), contato do RH, `logo_path` opcional, criada_em.
- `perfis`: liga `auth.users` ao papel (`keroseg` ou `rh`), à empresa (para o RH), nome e `foto_path` opcional.
- `funcionarios`: empresa, nome, setor, função, data de admissão, **CPF guardado como HMAC-SHA256 com `CPF_HMAC_SECRET`** (mais os 3 últimos dígitos para exibição, se precisar), data de nascimento para conferência, ativo.
- `eleicoes`: empresa, token público do link, início, fim (em `America/Sao_Paulo`), número de titulares/suplentes, status calculado pelo horário.
- `candidatos`: eleição, funcionário, apelido na cédula, `foto_path` opcional.
- `participacoes`: eleição + funcionário (**quem votou, sem dizer em quem**).
- `votos`: eleição + candidato ou branco. **Sem funcionário, sem horário, sem nada que ligue à participação**; ordem de inserção sem significado.
- `sessoes_voto`, `tentativas_acesso`: para a sessão de uso único (15 min) e o limite de 5 erros por CPF e 20 por IP a cada 15 min.
- `auditoria`: quem mudou o quê na parte administrativa (empresa, período, candidatos). **Nunca registra voto.**

RPCs (mesma semântica do mock, que é a fonte da verdade do comportamento):

- `iniciar_votacao(token, cpf, nascimento, ip_hash)`: confere período, limite de tentativas e se já votou; devolve uma sessão de uso único.
- `registrar_voto(sessao, candidato | branco)`: grava a participação e o voto **na mesma transação, em tabelas separadas**, consome a sessão e devolve só o código do comprovante.
- `andamento(eleicao)`: participação (quem votou / quem falta, por setor). **Nunca contagem de votos.**
- `resultado(eleicao)`: **só depois do fim**; antes, não devolve nada. Desempate por data de admissão (mais antigo).
- `definir_periodo(eleicao, inicio, fim)`: trava depois que a votação começa.

Políticas RLS: o RH só lê a própria empresa; a KeroSeg lê todas; o funcionário não tem acesso direto a nenhuma tabela (só pelas RPCs, via servidor).

### Etapa 2 — Trocar o mock pelo banco

- Crie `src/lib/supabase/{servidor,admin,navegador}.ts` com `@supabase/ssr`.
- Reescreva a camada de dados para chamar o Supabase **mantendo as mesmas assinaturas** que as telas já usam, para não mexer no visual.
- Mova `mock.ts` e `seed.ts` para `_para_apagar/`. Remova `MODO_DEMO`, `entrarComoDemo`, os botões de demonstração do `/entrar`, os usuários fixos de `sessao.ts` e o bloco de CPFs de teste do `/v/[token]`.
- Mantenha a regra já documentada: **`confirmarVoto` não chama `revalidatePath` nem mexe em cookie**, senão a tela "Voto registrado" some.

### Etapa 3 — Login real

- RH e KeroSeg entram por **link mágico do Supabase Auth** (o formulário do `/entrar` já existe; só ligue de verdade). `proxy.ts` passa a checar a sessão do Supabase e o papel em `perfis`.
- Mantenha o `destinoSeguro(voltar, papel)` (só aceita caminho interno do próprio papel).
- A KeroSeg **convida** o RH de cada empresa por e-mail (a conta nasce já ligada à empresa). Ninguém se cadastra sozinho.
- O primeiro usuário KeroSeg: me passe o SQL ou o passo a passo para eu criar o meu.
- Me diga o que eu preciso configurar à mão no painel do Supabase (URLs de redirecionamento, modelo do e-mail em português com a marca KeroSeg, SMTP).

### Etapa 4 — Cadastros reais na área da KeroSeg (`/admin`)

- **Nova empresa:** razão social, nome fantasia, CNPJ com máscara e validação dos dígitos verificadores (mensagem clara se for inválido ou já existir), cidade/UF, e-mail do RH (dispara o convite), logo opcional.
- **Funcionários:** importar planilha (CSV/XLSX com nome, CPF, nascimento, setor, função, admissão), com **pré-visualização e erro por linha** antes de gravar (CPF inválido, duplicado, data errada), e adição/edição/desativação individual.
- **Eleição:** criar para a empresa, definir período, titulares e suplentes, escolher os candidatos entre os funcionários, gerar link + QR code (já existe; agora com o domínio de `NEXT_PUBLIC_APP_URL`).
- Validações com `zod` no servidor (o cliente só ajuda).

### Etapa 5 — Dados de teste só para mim

- **Não** deixe CPF de teste em nenhuma tela, nem no código de produção.
- Crie `supabase/seed-teste.sql` (empresa fictícia, uns 15 funcionários com CPFs válidos fictícios, uma eleição aberta) para eu rodar **só em ambiente de teste**, com um aviso grande no topo do arquivo.
- Crie `TESTE-LOCAL.md` na raiz, **no `.gitignore`**, com: a empresa de teste, a tabela de CPFs e datas de nascimento, o link de votação, como entrar como RH e KeroSeg, e como apagar os dados de teste antes de usar com cliente de verdade.

### Etapa 6 — Melhorias de UX e UI

**Já aprovadas (implemente):**

1. **Logo da empresa (opcional).** Upload no cadastro da empresa (bucket do Supabase Storage, PNG/JPG/WEBP, até 1 MB, recorte quadrado). Aparece no topo da tela de votação, ao lado do nome da empresa, e no cartão da empresa nos painéis. Sem logo, continua o círculo com as iniciais que já existe. A marca KeroSeg continua sendo a principal da plataforma.
2. **Área de perfil** para RH e KeroSeg (item na barra lateral e no cabeçalho): nome, e-mail (só leitura), foto opcional (substitui as iniciais no avatar), escolha de tema (escuro padrão / claro / sistema; o seletor já existe em `src/components/tema/alternar-tema.tsx`) e sair. O RH vê também os dados da própria empresa (só leitura).

**Para propor (liste com esforço estimado e me pergunte antes de fazer):**

- Foto opcional dos candidatos na cédula (ajuda quem lê com dificuldade).
- Ata da eleição em PDF ao encerrar, com o resultado e os campos que a NR-5 pede.
- Comprovante de voto em PDF/imagem para o funcionário guardar.
- Mostrar a participação mínima da NR-5 no painel (o sistema mostra, a KeroSeg decide).
- Aviso por e-mail ao RH quando a votação abre e 24 h antes de fechar.
- Edição e arquivamento de empresas e eleições, com histórico na auditoria.
- Estados vazios com orientação ("Nenhuma empresa ainda: cadastre a primeira"), confirmações antes de ações que não voltam atrás e mensagens de erro que dizem o que fazer.
- Revisão de acessibilidade (contraste nos dois temas, foco visível, alvos de 44 px, leitor de tela na cédula).
- Qualquer outra melhoria que você notar ao usar a plataforma de ponta a ponta.

Mantenha a identidade visual atual: tema escuro padrão com a aurora da marca, bento grid, barra lateral escura com o item ativo recortado, Montserrat + Inter, as utilidades de movimento já existentes (`pressable`, `liftable`, `entra`) e `prefers-reduced-motion` respeitado. Nada de fundo branco liso. Logo sempre com fundo transparente, versão `-escuro.png` sobre fundo escuro.

### Etapa 7 — Testes e fechamento

- Testes unitários das regras críticas contra o banco de teste (ou com o banco mockado na fronteira, não na lógica): voto secreto (não dá para ligar participação a voto), voto único, prazo, resultado só depois do fim, limite de tentativas, sessão de uso único, desempate, validação de CNPJ e CPF, RLS (RH não lê outra empresa).
- Atualize os e2e para usar o `seed-teste.sql`.
- `pnpm check` e `pnpm build` passando.
- Atualize `CLAUDE.md` ("Estado atual", rotas, onde cada coisa está), `README.md` (como rodar do zero) e crie `docs/handoff_<data>_producao.md` com as decisões tomadas e o que falta.
- Faça uma lista de verificação para a primeira eleição real (o que eu confiro antes de mandar o link para os funcionários).

## 5. O que não pode quebrar

- **Voto secreto:** ninguém (nem a KeroSeg, nem o RH, nem quem tem acesso ao banco) consegue descobrir em quem uma pessoa votou.
- **Prazo:** fora do período não aceita voto e mostra a mensagem certa ("ainda não começou", "você já votou", "o período de votação acabou").
- **Resultado só depois do prazo**, e aí visível para todos (KeroSeg, RH e funcionários pelo link). Antes disso, nenhuma contagem nem parcial, nem para o RH.
- **RH vê** só a própria empresa e só a participação.
- Funcionário vota pelo celular, sem criar conta, em menos de um minuto.

## 6. Dúvidas que você deve me fazer (antes da etapa em que importam)

- Confirmação do projeto `keroseg` (id e região).
- Domínio de produção para `NEXT_PUBLIC_APP_URL` e para os redirecionamentos do login.
- Se a data de nascimento deve ser guardada em claro ou também como hash.
- Por quanto tempo guardar os dados da eleição (a NR-5 pede que os documentos fiquem disponíveis por pelo menos 5 anos).
- Qualquer conflito entre este prompt e o `CLAUDE.md`.

## 7. Relatório no fim de cada etapa

1. O que foi feito e a lista de arquivos alterados.
2. Migrations aplicadas (nome e resumo) e o resultado dos advisors do Supabase.
3. Como rodar e testar no **PowerShell do Windows**, passo a passo.
4. Resultado de `pnpm lint`, `pnpm typecheck`, `pnpm test` e, quando couber, `pnpm test:e2e` e `pnpm build`.
5. Decisões que preciso tomar antes da próxima etapa.

Comece pela seção 0 e pela confirmação do projeto `keroseg` no Supabase.
