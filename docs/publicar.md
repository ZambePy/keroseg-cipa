# Publicar o site e a plataforma

Roteiro para colocar a KeroSeg no ar: Registro.br (domínio), Vercel (site), Supabase (banco) e Resend (e-mail).
Está na ordem em que as coisas dependem umas das outras. Nada daqui foi executado ainda.

## 0. Endereço provisório (para o cliente ver)

Funciona hoje, sem domínio, sem banco e sem custo. O site roda com os dados de demonstração.

1. Entrar em vercel.com com a conta do GitHub que tem o repositório.
2. "Add New… > Project", escolher o repositório `keroseg-cipa` e clicar em "Deploy". Não precisa preencher variável nenhuma.
3. A Vercel devolve um endereço `algo.vercel.app`. É esse que se manda para o cliente.

O que saber sobre o endereço provisório:

- Fica **fora do Google** (sem `SITE_INDEXAVEL`, o site e o `robots.txt` bloqueiam os buscadores).
- O **login é de demonstração**: quem tiver o link entra no painel da empresa e no da KeroSeg pelos atalhos. Os dados são fictícios.
- Os **votos de demonstração** voltam ao início de tempos em tempos.
- Os **pedidos dos formulários não ficam guardados** (não há banco); o WhatsApp abre normalmente.
- A cada `git push` na `main`, a Vercel publica de novo sozinha.

## 1. Domínio (Registro.br)

1. Registrar `keroseg.com.br` com o CNPJ da KeroSeg.
2. Na Vercel: Project > Settings > Domains > adicionar `keroseg.com.br` e `www.keroseg.com.br`.
3. A Vercel mostra os registros de DNS (um `A` para o domínio e um `CNAME` para o `www`). Criar os dois no Registro.br, em "Editar zona".
4. Esperar a Vercel marcar o domínio como válido (minutos a algumas horas).

## 2. E-mail da empresa

O site mostra `comercial@keroseg.com.br`. Essa caixa precisa existir antes de o site ir ao ar
(Google Workspace, Zoho Mail ou outro). O provedor passa os registros `MX` para criar no Registro.br.
Se a caixa não existir a tempo, trocar ou tirar o e-mail em `src/components/site/rodape-site.tsx` e `orcamento.tsx`.

## 3. Banco (Supabase)

1. Criar o projeto no Supabase (região São Paulo).
2. Aplicar as migrations de `supabase/migrations/` em ordem (ver `docs/banco.md`).
3. Não aplicar o `supabase/seed.sql` em produção: ele é a demonstração.
4. Copiar de Project Settings > API: a URL, a chave `anon` e a chave `service_role`.
5. Antes da primeira eleição real, passar o projeto para o plano pago: projeto gratuito é pausado quando fica parado.

## 4. E-mail de aviso dos pedidos (Resend)

1. Criar a conta, adicionar o domínio `keroseg.com.br` e criar no Registro.br os registros que o Resend mostrar.
2. Gerar a chave de API.

## 5. Variáveis na Vercel

Project > Settings > Environment Variables (ambiente Production). Depois de salvar, fazer um novo deploy.

| Variável | Valor |
|---|---|
| `NEXT_PUBLIC_APP_URL` | `https://keroseg.com.br` |
| `SITE_INDEXAVEL` | `1` (só no domínio definitivo) |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave `anon` |
| `SUPABASE_SERVICE_ROLE_KEY` | chave `service_role` (segredo) |
| `CPF_HMAC_SECRET` | 48 bytes aleatórios (comando no `.env.example`); **não trocar depois** de cadastrar eleitores |
| `RESEND_API_KEY` | chave do Resend (segredo) |
| `PEDIDOS_EMAIL_DE` | `Site KeroSeg <site@keroseg.com.br>` |
| `PEDIDOS_EMAIL_PARA` | `comercial@keroseg.com.br` |

Com as três do Supabase e o `CPF_HMAC_SECRET`, o app troca sozinho a demonstração pelo banco.

## 6. Antes de divulgar o endereço definitivo

- [ ] **Login real** dos painéis no lugar dos atalhos de demonstração (Fase 3). Sem isso, não publicar com dados reais.
- [ ] **Cadastro** de empresas, funcionários e candidatos pela KeroSeg.
- [ ] **Revisão da KeroSeg** em todo o conteúdo normativo: diagnóstico, prazos, treinamentos, glossário, artigos, galpão, jogo dos EPIs, roteiro e ajuda do painel.
- [ ] **Política de privacidade** (`/privacidade`) revisada, com razão social, CNPJ e encarregado.
- [ ] Uma eleição de teste de ponta a ponta no banco real, com voto, encerramento e resultado.
- [ ] Fotos reais da equipe e dos treinamentos.
- [ ] Conferir como o link aparece no WhatsApp (imagem de compartilhamento) e o `sitemap.xml` no Google Search Console.
