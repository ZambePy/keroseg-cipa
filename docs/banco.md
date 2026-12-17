# Banco de dados (Fase 1)

O banco da eleição da CIPA está escrito e testado, mas **ainda não foi aplicado em nenhum Supabase**. Enquanto as chaves do Supabase não estiverem no ambiente, o app continua rodando com os dados de demonstração.

## O que existe

| Arquivo | O que tem |
|---|---|
| `supabase/migrations/20261212120000_pedidos_site.sql` | Tabela dos pedidos do site |
| `supabase/migrations/20261212130000_fase1_banco.sql` | Tabelas da eleição, RLS, travas e as funções do voto |
| `supabase/seed.sql` | Dados de demonstração (três empresas). Gerado por `npm run db:seed-sql`; só para desenvolvimento |
| `src/lib/dados/index.ts` | Porta única dos dados: usa o banco quando está configurado, a demonstração quando não |
| `src/lib/dados/supabase.ts` | Consultas ao Supabase, só no servidor |
| `src/lib/dados/mock.ts` | Dados de demonstração em memória |
| `tests/unit/banco.test.ts` | Regras do banco, num Postgres embutido (PGlite) |
| `tests/unit/repositorio-banco.test.ts` | O repositório do banco de ponta a ponta, com a API do Supabase imitada |

## Como o banco protege o voto

- `participacao` (quem votou) e `votos` (em quem) não têm coluna em comum. `votos` tem só `id`, `eleicao_id` e `candidato_id`: sem funcionário, sem CPF, sem horário, sem sequência.
- Ninguém lê `votos` nem `participacao` direto: nem o eleitor, nem o RH, nem a KeroSeg. Só as funções do banco chegam nelas.
- `registrar_voto` é o único caminho de escrita e grava os dois numa transação. A chave primária de `participacao` impede o segundo voto.
- O prazo é conferido com o relógio do banco. `resultado` e `resultado_por_token` não devolvem contagem antes do fim, para ninguém.
- Depois do fim, os votos são regravados em ordem sorteada e com IDs novos (`embaralhar_votos`).
- O comprovante é sorteado na hora e não fica guardado.
- O CPF não é guardado em texto: só o HMAC com o segredo `CPF_HMAC_SECRET`, que fica no servidor.
- Cinco erros de data de nascimento em 15 minutos bloqueiam aquele CPF; vinte erros, o IP.
- O período e os candidatos travam quando a votação começa.

Limite conhecido: quem tem acesso de superusuário ao Postgres durante a votação poderia, em tese, cruzar metadados internos das duas linhas gravadas juntas. Por isso o acesso ao banco fica restrito e os votos são embaralhados no fim. Isso vai para `docs/seguranca.md` na Fase 5.

## Testar as regras (não precisa de Docker)

```
npm test
```

## Subir o banco local (precisa do Docker Desktop)

Este computador ainda não tem Docker. Depois de instalar o Docker Desktop:

```
npx supabase init        # só na primeira vez; cria supabase/config.toml
npx supabase start       # sobe o Supabase local e mostra a URL e as chaves
npx supabase db reset    # aplica as migrations e o seed
```

No `.env.local`, com os valores que o `supabase start` mostrar:

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
CPF_HMAC_SECRET=segredo-apenas-para-desenvolvimento
```

Com esse segredo de desenvolvimento, a tela de votação mostra CPFs de teste do seed. Em produção o segredo é outro e essa lista fica sempre vazia.

## Aplicar no Supabase de produção (só quando o dono pedir)

```
npx supabase link --project-ref <ref do projeto>
npx supabase db push     # aplica só as migrations; o seed NÃO vai para produção
```

No Cloudflare, as mesmas quatro variáveis, com um `CPF_HMAC_SECRET` novo (ver `.env.example` e `docs/publicar.md`).

## O que ainda não foi verificado

- As consultas de `src/lib/dados/supabase.ts` nunca rodaram contra um Supabase de verdade: os testes usam as funções reais do banco, mas imitam a API REST.
- Os painéis ainda usam o login de demonstração (cookie de papel). O login real por e-mail é a Fase 3; até lá o servidor consulta o banco com a chave de serviço.
