# KeroSeg · Eleição da CIPA

Plataforma da **KeroSeg** para conduzir a eleição da CIPA (NR-5) das empresas clientes: a empresa manda um link, o funcionário vota pelo celular com voto secreto, o RH acompanha quem falta votar e o resultado sai para todos quando o prazo acaba.

## Situação atual

O sistema real (Next.js + Supabase + Vercel) está sendo construído por fases, seguindo [`docs/prompt-sistema-real.md`](docs/prompt-sistema-real.md).

| Fase | O que é | Status |
|---|---|---|
| 0. Preparação | App Next.js, tokens da marca, tema claro/escuro, componentes e **todas as telas com dados de demonstração** | Pronta para revisão |
| 1. Banco | Migrations, RLS, funções do voto, seed, testes das regras | A fazer |
| 2. Votação | `/v/[token]`: fluxo completo do eleitor | A fazer |
| 3. Painel do RH | Andamento, busca, filtro, resultado depois do prazo | A fazer |
| 4. Painel KeroSeg | Empresas, período, link + QR code, cadastro mínimo | A fazer |
| 5. Acabamento | Revisão de design, acessibilidade, `docs/seguranca.md` | A fazer |
| 6. Publicação | Supabase de produção, Vercel, domínio | A fazer |

O protótipo validado continua em `prototipo/index.html` como referência de fluxos e textos (abra direto no navegador).

## Rodar no computador

Precisa de **Node.js 22 ou mais novo** e **pnpm**.

```powershell
# uma vez: ativar o pnpm que vem com o Node
corepack enable

# instalar as dependências
pnpm install

# criar o arquivo de variáveis (preencher na Fase 1)
Copy-Item .env.example .env.local

# subir o app em http://localhost:3000
pnpm dev
```

Páginas (com dados de demonstração, sem banco):

- `/` apresentação da plataforma, com a cédula funcionando num celular.
- `/entrar` login; na demonstração há atalhos "RH da empresa" e "KeroSeg".
- `/v/boa-vista-2026` votação aberta · `/v/rio-claro-2026` agendada · `/v/vale-verde-2026` encerrada.
- `/painel` RH · `/admin` KeroSeg.
- `/design` sistema de design (só em desenvolvimento).

Os votos de demonstração ficam na memória do servidor e voltam ao início a cada `pnpm dev`.

## Comandos

| Comando | O que faz |
|---|---|
| `pnpm dev` | App em modo desenvolvimento |
| `pnpm build` | Build de produção |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Gera os tipos das rotas e roda o TypeScript |
| `pnpm test` | Testes unitários (Vitest) |
| `pnpm test:e2e` | Testes de ponta a ponta (Playwright). Na primeira vez: `pnpm exec playwright install chromium` |
| `pnpm check` | Lint + typecheck + testes unitários |

## Variáveis de ambiente

Ficam em `.env.local` (nunca vai para o git). Modelo em [`.env.example`](.env.example).

| Variável | Onde é usada |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Endereço do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Só no servidor |
| `CPF_HMAC_SECRET` | Segredo do HMAC do CPF, só no servidor |
| `NEXT_PUBLIC_APP_URL` | Endereço público do app (link da votação, QR code) |

## Estrutura

```
src/
  app/(publico)/       página inicial e votação /v/[token]
  app/(auth)/entrar/   login
  app/(app)/           painel do RH e admin da KeroSeg (casca com barra lateral)
  app/design/          sistema de design (só dev)
  components/ui/       componentes base (padrão shadcn/ui, customizados para a marca)
  components/shell/    barra lateral, cabeçalho, pílulas, blocos do grid
  components/votacao/  fluxo do eleitor · painel/ andamento, período, link + QR · inicio/ página inicial
  lib/dados/           tipos, seed e repositório de demonstração (vira Supabase na Fase 1)
  lib/                 CPF/CNPJ, datas, formatação, sessão, validação (Zod)
  proxy.ts             protege /painel e /admin
  styles/globals.css   tokens da marca, tema claro/escuro e utilidades de movimento
supabase/migrations/   SQL versionado (Fase 1)
tests/unit/            Vitest
tests/e2e/             Playwright
public/marca/          logos (recortes e versões com fundo transparente)
docs/                  requisitos, empresa, identidade visual, plano do sistema real
assets/                arquivos originais da marca e referências
prototipo/             protótipo validado (referência até a Fase 5)
```

## Documentação

- [`CLAUDE.md`](CLAUDE.md): regras que não podem quebrar e fluxo de trabalho.
- [`docs/prompt-sistema-real.md`](docs/prompt-sistema-real.md): plano do sistema real.
- [`docs/requisitos.md`](docs/requisitos.md): o que o cliente pediu, regras da NR-5 e modelo de dados.
- [`docs/empresa.md`](docs/empresa.md): quem é a KeroSeg, serviços e tom de voz.
- [`docs/identidade-visual.md`](docs/identidade-visual.md): logotipos, cores, fontes e padrões visuais.
