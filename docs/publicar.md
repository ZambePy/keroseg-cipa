# Publicar o site e a plataforma

Roteiro para colocar a KeroSeg no ar com a stack decidida em 17/12:

| Peça | Para quê | Custo |
|---|---|---|
| **Registro.br** | Domínio `.com.br` | Anuidade do domínio |
| **Cloudflare** | DNS, hospedagem (Workers), receber e-mail (Email Routing) | DNS e Email Routing grátis; Workers Paid recomendado, US$ 5/mês |
| **GitHub** | Código; cada `git push` na `main` publica sozinho | Grátis |
| **Supabase** | Banco, login por link no e-mail, imagens | Grátis no começo; plano pago antes da primeira eleição real |
| **Resend** | Enviar e-mail (avisos de pedido e links de login) | Grátis no volume da KeroSeg |

Está na ordem em que as coisas dependem umas das outras. Nada daqui foi executado ainda.

Neste roteiro, `DOMINIO` é o domínio escolhido. `keroseg.com.br` já está registrado por outra pessoa; o nome está a definir.

## 0. Antes: o que o código já tem

- `wrangler.jsonc` e `open-next.config.ts`: o app inteiro roda num Worker só, chamado `keroseg`, pelo adaptador OpenNext.
- O build de produção é `npx opennextjs-cloudflare build` e a publicação é `npx opennextjs-cloudflare deploy`. **Não use `wrangler deploy` direto**: ele não copia as páginas geradas no build.
- No Windows o adaptador não é garantido. Por isso o build de produção roda na própria Cloudflare (Workers Builds), ligado ao GitHub.

## 1. Cloudflare: conta e plano

1. Criar a conta em dash.cloudflare.com, no nome da KeroSeg.
2. **Plano dos Workers.** No gratuito, cada acesso tem 10 ms de processamento; montar uma tela do painel ou da votação pode passar disso e dar erro. Antes de divulgar, assinar o **Workers Paid** (US$ 5/mês, Workers & Pages > Plans). Para o endereço provisório, o gratuito serve.

## 2. Publicar pelo GitHub (Workers Builds)

1. Workers & Pages > Create > **Import a repository** > conectar o GitHub e escolher `ZambePy/keroseg-cipa`, branch `main`.
2. Nome do projeto: `keroseg` (precisa ser igual ao `name` do `wrangler.jsonc`).
3. Comandos:
   - **Build command:** `npx opennextjs-cloudflare build`
   - **Deploy command:** `npx opennextjs-cloudflare deploy`
   - Pasta raiz: `/`
4. **Variáveis de build** (Settings > Build > Variables and secrets). As `NEXT_PUBLIC_*` entram no código na hora do build, então precisam estar aqui:

   | Variável | Valor |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave `anon` (pública) |
   | `NEXT_PUBLIC_APP_URL` | `https://DOMINIO` (ou o endereço `workers.dev`, no provisório) |
   | `SITE_INDEXAVEL` | `1` só no domínio definitivo; vazio no provisório |

   Se o build reclamar da versão do Node, criar `NODE_VERSION` = `22`.
5. **Variáveis e segredos do Worker** (Settings > Variables and Secrets). O `wrangler.jsonc` tem `keep_vars`, então um deploy não apaga o que está aqui:

   | Nome | Tipo | Valor |
   |---|---|---|
   | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, `SITE_INDEXAVEL` | Texto | os mesmos do build |
   | `SUPABASE_SERVICE_ROLE_KEY` | **Segredo** | chave `service_role` |
   | `CPF_HMAC_SECRET` | **Segredo** | 48 bytes aleatórios (comando no `.env.example`); **não trocar depois** de cadastrar eleitores |
   | `RESEND_API_KEY` | **Segredo** | chave do Resend |
   | `PEDIDOS_EMAIL_DE` | Texto | `Site KeroSeg <site@DOMINIO>` |
   | `PEDIDOS_EMAIL_PARA` | Texto | `comercial@DOMINIO` |

6. Fazer o primeiro deploy. A Cloudflare devolve um endereço `keroseg.<conta>.workers.dev`.

Sem as variáveis do Supabase, o app roda na **demonstração**: login pelos atalhos, dados fictícios, votos em memória (cada instância do Worker tem a sua cópia, então os números podem não bater entre acessos). Serve para mostrar ao cliente, nunca para uma eleição.

## 3. Domínio (Registro.br) com o DNS na Cloudflare

1. Registrar `DOMINIO` no Registro.br com o CNPJ da KeroSeg.
2. Na Cloudflare: **Add a domain** > `DOMINIO` > plano **Free**. Ela mostra dois servidores de nome (`*.ns.cloudflare.com`).
3. No Registro.br, no domínio: **Alterar servidores DNS** > colocar os dois da Cloudflare. A ativação leva de minutos a algumas horas.
4. No Worker `keroseg`: Settings > **Domains & Routes** > Add > **Custom Domain** > `DOMINIO` e depois `www.DOMINIO`. A Cloudflare cria os registros de DNS e o certificado sozinha.
5. Trocar `NEXT_PUBLIC_APP_URL` (build e Worker) para `https://DOMINIO`, `SITE_INDEXAVEL` para `1`, e publicar de novo.

## 4. E-mail da empresa

**Receber (grátis):** Cloudflare > `DOMINIO` > **Email Routing** > criar `comercial@DOMINIO` encaminhando para o e-mail que o Tales já usa. A Cloudflare cria os registros `MX` sozinha.

**Enviar:** pelo Resend (passo 5). Se o Tales quiser responder como `comercial@DOMINIO` pelo Gmail, dá para cadastrar o SMTP do Resend em "Enviar e-mail como" no Gmail.

O site mostra `comercial@keroseg.com.br` em `src/lib/site/contato.ts`, `src/components/site/rodape-site.tsx` e `orcamento.tsx`, e o `.env.example` usa o mesmo domínio. Trocar pelo domínio escolhido antes de publicar.

## 5. Resend (envio de e-mail)

1. Criar a conta e adicionar o domínio `DOMINIO`. O Resend mostra registros de DNS (SPF, DKIM e, se quiser, DMARC). Criar todos na Cloudflare (DNS > Records), como **DNS only** (nuvem cinza).
2. Esperar o domínio ficar **Verified**.
3. Gerar uma chave de API e colocar no segredo `RESEND_API_KEY` do Worker.

## 6. Supabase

O projeto `kerosegg` (São Paulo) já existe, com as migrations aplicadas (ver `docs/banco.md`). O seed de demonstração **não** vai para produção.

1. **Authentication > URL Configuration:**
   - Site URL: `https://DOMINIO`
   - Redirect URLs: `https://DOMINIO/**`, o endereço `workers.dev` enquanto for provisório, e `http://localhost:3000/**` para o desenvolvimento.

   Sem isso, o link de login do e-mail volta para o endereço errado.
2. **Authentication > Emails > SMTP Settings:** ligar o SMTP próprio com o Resend (host `smtp.resend.com`, porta `465`, usuário `resend`, senha = uma chave de API do Resend, remetente `login@DOMINIO`). O e-mail padrão do Supabase manda só uns poucos por hora e sai com o nome do Supabase.
3. Copiar de Project Settings > API: a URL, a chave `anon` e a chave `service_role` (passo 2).
4. **Plano:** projeto gratuito é pausado quando fica parado e não tem backup para baixar. Antes da primeira eleição real de cliente, passar para o plano pago e repassar o custo no preço da eleição.

## 7. Testar no computador como no Cloudflare (opcional)

`npm run preview` monta o app com o adaptador e abre em `http://localhost:8787`. Para usar o banco, copiar o `.env.local` para `.dev.vars` (fora do git). No Windows pode falhar por limitação do adaptador; nesse caso, testar pelo endereço `workers.dev` ou pelo WSL.

## 8. Antes de divulgar o endereço definitivo

- [ ] **Login real** dos painéis no lugar dos atalhos de demonstração (Fase 3). Sem isso, não publicar com dados reais.
- [ ] **Cadastro** de empresas, funcionários e candidatos pela KeroSeg.
- [ ] **Revisão da KeroSeg** em todo o conteúdo normativo: diagnóstico, prazos, treinamentos, glossário, artigos, galpão, jogo dos EPIs, roteiro e ajuda do painel.
- [ ] **Política de privacidade** (`/privacidade`) revisada, com razão social, CNPJ e encarregado.
- [ ] Uma eleição de teste de ponta a ponta no banco real, com voto, encerramento e resultado.
- [ ] Fotos reais da equipe e dos treinamentos.
- [ ] Conferir como o link aparece no WhatsApp (imagem de compartilhamento) e o `sitemap.xml` no Google Search Console.
- [ ] Workers Paid assinado e Supabase no plano pago antes da primeira eleição real.
