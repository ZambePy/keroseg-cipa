# KeroSeg · Eleição da CIPA

Plataforma da **KeroSeg** para conduzir a eleição da CIPA (NR-5) das empresas clientes: a empresa manda um link, o funcionário vota pelo celular com voto secreto, o RH acompanha quem falta votar e o resultado sai para todos quando o prazo acaba.

## Situação atual

O sistema real (Next.js + Supabase, publicado no Cloudflare Workers) segue [`docs/prompt-sistema-real.md`](docs/prompt-sistema-real.md). O estado de hoje, as decisões e o que falta estão em [`docs/handoff_2026-12-13_producao.md`](docs/handoff_2026-12-13_producao.md).

| Parte | Status |
|---|---|
| Site institucional da KeroSeg | Pronto; textos de norma esperam a revisão da KeroSeg |
| Banco da eleição (Supabase, RLS, funções do voto) | Aplicado e testado |
| Login por link no e-mail | Funcionando com o banco ligado |
| Cadastros da KeroSeg (empresa, funcionários por planilha, eleição, candidatos, logo) | Funcionando com o banco ligado |
| Votação pelo celular e resultado depois do fim | Funcionando com o banco ligado |
| Painel do RH e perfil | Funcionando com o banco ligado |
| Treinamentos | Só demonstração, sem banco |
| Domínio, e-mail da empresa e publicação definitiva | A fazer |

O app tem dois modos. **Com as chaves do Supabase no `.env.local`**, usa o banco. **Sem elas**, roda com dados de demonstração em memória, que é como uma prévia publicada sem as chaves funciona. Como publicar: [`docs/publicar.md`](docs/publicar.md).

## Rodar no computador

Precisa de **Node.js 22 ou mais novo** (que já inclui o **npm**).

```powershell
# instalar as dependências
npm install

# criar o arquivo de variáveis (sem as chaves, o app roda na demonstração)
Copy-Item .env.example .env.local

# subir o app em http://localhost:3000
npm run dev
```

### Com o banco ligado

Preencha as chaves do Supabase no `.env.local` (tabela abaixo) e use os scripts de teste:

```powershell
node scripts/dados-de-teste.mjs criar            # empresa fictícia, 15 funcionários, eleição aberta, um RH
node scripts/acesso.mjs seu-email@exemplo.com    # link de acesso de uso único para a KeroSeg, sem e-mail
node scripts/acesso.mjs rh-teste@keroseg.example # link para o RH da empresa de teste
node scripts/dados-de-teste.mjs apagar           # tira os dados de teste
```

O primeiro comando grava `TESTE-LOCAL.md` (fora do git) com o link de votação, os CPFs e as datas de nascimento. `--minutos 4` cria uma eleição que fecha logo, para ver o resultado.

### Sem o banco (demonstração)

- `/entrar` tem os atalhos "RH da empresa" e "KeroSeg".
- `/v/boa-vista-2026` votação aberta · `/v/rio-claro-2026` agendada · `/v/vale-verde-2026` encerrada.
- Os votos ficam na memória do servidor e voltam ao início a cada `npm run dev`.

Nos dois modos: `/` site da KeroSeg · `/cipa` apresentação da plataforma · `/painel` RH · `/admin` KeroSeg · `/design` sistema de design (só em desenvolvimento).

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | App em modo desenvolvimento |
| `npm run build` | Build de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | Gera os tipos das rotas e roda o TypeScript |
| `npm test` | Testes unitários (Vitest) |
| `npm run test:e2e` | Testes de ponta a ponta (Playwright), com o app rodando. Com o banco ligado roda `banco.spec.ts` (cria e apaga as próprias empresas); sem ele, os da demonstração. Na primeira vez: `npx playwright install chromium` |
| `npm run check` | Lint + typecheck + testes unitários |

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
  app/(publico)/       site da KeroSeg, /cipa e votação /v/[token]
  app/(auth)/entrar/   login
  app/(app)/           painel do RH e admin da KeroSeg (casca com barra lateral)
  app/design/          sistema de design (só dev)
  components/ui/       componentes base (padrão shadcn/ui, customizados para a marca)
  components/shell/    barra lateral, cabeçalho, pílulas, blocos do grid
  components/votacao/  fluxo do eleitor · painel/ andamento, período, link + QR · inicio/ página inicial
  lib/dados/           tipos e os dois repositórios: Supabase (com as chaves) e demonstração (sem elas)
  lib/cadastro/        regras dos cadastros: empresa, planilha de funcionários, imagens
  lib/                 CPF/CNPJ, datas, formatação, sessão, validação (Zod)
  proxy.ts             protege /painel e /admin
  styles/globals.css   tokens da marca, tema claro/escuro e utilidades de movimento
supabase/migrations/   SQL versionado do banco
scripts/               dados de teste e acesso sem e-mail (só na máquina do desenvolvedor)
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
- [`docs/handoff_2026-12-13_producao.md`](docs/handoff_2026-12-13_producao.md): estado atual, decisões, o que falta e a lista da primeira eleição real.
- [`docs/banco.md`](docs/banco.md): o banco, as chaves e como testar.
- [`docs/prompt-teste-desktop.md`](docs/prompt-teste-desktop.md): roteiro de teste de ponta a ponta com gravação de vídeo.
- [`docs/requisitos.md`](docs/requisitos.md): o que o cliente pediu, regras da NR-5 e modelo de dados.
- [`docs/empresa.md`](docs/empresa.md): quem é a KeroSeg, serviços e tom de voz.
- [`docs/identidade-visual.md`](docs/identidade-visual.md): logotipos, cores, fontes e padrões visuais.
