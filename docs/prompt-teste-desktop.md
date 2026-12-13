# Prompt para o Claude do desktop: testar o projeto inteiro e gravar vídeo

> Cole tudo abaixo da linha no chat do Claude ligado à pasta `keroseg-cipa`.

---

Você vai **testar** o projeto `keroseg-cipa` de ponta a ponta, **gravar a tela** de cada fluxo e me
entregar os vídeos com um relatório. Não é para programar: é para usar o sistema como as pessoas
vão usar e me dizer o que funciona, o que falha e o que ficou estranho.

O projeto é a plataforma da KeroSeg (consultoria de segurança do trabalho) para a eleição da CIPA
(NR-5): a KeroSeg cadastra a empresa, os funcionários e a eleição; o funcionário vota pelo celular
com CPF e data de nascimento; o RH da empresa acompanha quem falta votar; o resultado só aparece
depois do fim. Leia o `CLAUDE.md` antes de começar (as "Regras que não podem quebrar" são o que você
mais precisa conferir).

## Regras

- **Não mude código, não faça commit, não faça push, não aplique migration.** Se achar um defeito,
  descreva (tela, passo, o que esperava, o que aconteceu, print). Não conserte.
- **Não imprima nem copie segredos.** As chaves ficam no `.env.local`; não abra esse arquivo no
  chat nem mostre o conteúdo. Os scripts abaixo já leem o que precisam.
- Use só o projeto Supabase deste `.env.local`. Não mexa em dados que você não criou, exceto os
  dados de teste dos scripts.
- O projeto usa **npm**. Comandos para mim em PowerShell do Windows, um passo de cada vez.
- O Next só deixa um servidor de desenvolvimento por pasta. Se `http://localhost:3000` já responde,
  use esse. Se não, rode `npm run dev` em segundo plano e me avise; no fim, pare só o que você iniciou.

## Preparação

1. `git status` e `git log --oneline -5` (só para registrar o estado; não mexa em nada).
2. `npx tsc --noEmit`, `npx eslint src tests`, `npm test` e `npm run build`. Anote o resultado.
3. Dados de teste (empresa fictícia, 15 funcionários, eleição aberta, um usuário RH):
   ```powershell
   node scripts/dados-de-teste.mjs criar
   ```
   Isso grava `TESTE-LOCAL.md` na raiz, com o link de votação, os CPFs e as datas de nascimento.
4. Entrar nos painéis sem depender de e-mail (cada comando imprime um link de uso único):
   ```powershell
   node scripts/acesso.mjs rh-teste@keroseg.example     # RH da empresa de teste
   node scripts/acesso.mjs <e-mail da conta KeroSeg>    # painel da KeroSeg
   ```
   O e-mail da conta KeroSeg eu te passo no chat. Não tente o login pelo formulário `/entrar` mais
   de uma vez: o e-mail do Supabase manda cerca de 2 por hora.

## Como gravar

Grave com o **Playwright** que já está no projeto, usando o Edge instalado e a gravação de vídeo
(o ffmpeg do Playwright já está instalado):

```js
const { chromium } = require("playwright");
const browser = await chromium.launch({ channel: "msedge", slowMo: 350 });
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },               // celular; repita os painéis em 1440x900
  recordVideo: { dir: "_para_apagar/videos-teste", size: { width: 390, height: 844 } },
});
// ... passos ...
await ctx.close();                                       // o vídeo só é salvo ao fechar o contexto
```

- Escreva os scripts de teste em `_para_apagar/testes/` (a pasta está fora do git) e rode com
  `node` a partir da raiz do projeto.
- Use `slowMo` e pausas curtas (`waitForTimeout`) para o vídeo dar para acompanhar. Um vídeo por fluxo.
- Tire também prints de página inteira nos momentos importantes e **olhe os prints**: procure texto
  cortado, sobreposição, rolagem lateral e contraste ruim.
- Registre erros do console do navegador (`page.on("console")` e `page.on("pageerror")`).
- Se você tiver uma ferramenta própria de gravar a tela ou de GIF no navegador, pode usar no lugar,
  desde que o resultado seja um arquivo que eu consiga abrir.
- No fim, renomeie os vídeos com nomes claros (`1-cadastro.webm`, `2-votacao.webm`…) e me diga o
  caminho completo de cada um. Arquivos `.webm` abrem no Edge ou no Chrome.

## O que testar (um vídeo por bloco)

O que já foi conferido antes de você, para comparar: cadastro, votação, voto secreto no banco,
painel do RH, resultado com desempate, perfil, foto, logo e nova eleição passaram no navegador
contra o banco real em 13/12. Ainda **não** foram conferidos: o bloqueio depois de cinco erros,
o tema claro nas telas de votação e do admin, e o bloco 7 em 1440 de largura.

### 1. Cadastro pela KeroSeg (`/admin`), em 390 e em 1440 de largura
- Nova empresa: tudo vazio, CNPJ com dígito errado, CNPJ repetido, cadastro certo.
- Funcionários (`/admin/empresas/[id]/funcionarios`): importar um CSV com linhas boas e ruins
  (CPF inválido, data que não existe, CPF repetido, coluna faltando, arquivo salvo pelo Excel em
  Windows-1252 com acentos). Conferir que a prévia mostra o erro de cada linha, que nada é gravado
  antes de confirmar, e que reimportar o mesmo arquivo não duplica ninguém.
- Incluir um funcionário, editar, desativar e reativar.
- Criar a eleição: início no passado (tem que recusar), fim antes do início (recusar), certo.
- Candidatos: incluir, remover, e conferir que funcionário desativado não aparece na lista.
- Link + QR code da votação na página da empresa.
- Use um CNPJ diferente do da empresa de teste e **apague essa empresa no fim** (ver "Limpeza").

### 2. Votação pelo celular (`/v/[token]` do `TESTE-LOCAL.md`), em 390 de largura
- CPF certo com data errada (a mensagem não pode dizer qual dos dois está errado).
- Voto completo: entrada, cédula, confirmação, comprovante.
- Tentar votar de novo com o mesmo CPF: "Você já votou".
- Voto em branco com outro eleitor. Botão de corrigir na confirmação. Cancelar na cédula.
- Cinco erros seguidos com o mesmo CPF: tem que bloquear por um tempo.
- Link inválido (`/v/qualquer-coisa-errada`).

### 3. Painel do RH (`/painel` e todas as seções do menu)
- Participação geral e por setor batem com os votos que você deu.
- **O RH nunca vê contagem de votos nem resultado antes do fim.** Procure em todas as seções.
- RH tentando abrir `/admin` e `/admin/empresas/...`: tem que ser mandado de volta.
- Mensagens prontas e cartaz com QR em Divulgação. No celular, confira se todas as seções do menu
  estão alcançáveis.

### 4. Voto secreto no banco
Com um script Node que lê o `.env.local` (veja `scripts/_base.mjs`), confira e relate:
- `votos` só tem `id`, `eleicao_id`, `candidato_id`; `participacao` só tem `eleicao_id`,
  `funcionario_id`, `dia` (sem hora). Não existe coluna nem ordem que ligue um ao outro.
- `funcionarios.cpf_hash` é um hash de 64 letras; o CPF inteiro não aparece em tabela nenhuma.
- Com a chave pública (anon), as tabelas `votos`, `participacao`, `funcionarios` e `sessoes_voto`
  não devolvem nada, e as funções `iniciar_votacao`, `registrar_voto` e `resultado_por_token`
  recusam a chamada.

### 5. Resultado depois do fim
```powershell
node scripts/dados-de-teste.mjs criar --minutos 4
```
Isso recria os dados com uma eleição que fecha em 4 minutos (o link muda; releia o `TESTE-LOCAL.md`).
Dê uns 6 votos, com um empate entre dois candidatos, espere o fim e confira:
- o link público mostra o resultado e não aceita mais voto;
- o empate é decidido por quem foi admitido antes;
- titulares e suplentes batem com o cadastro (2 titulares e 1 suplente);
- o RH e a KeroSeg veem o mesmo resultado.

### 6. Perfil, logo da empresa e nova eleição
- Perfil (`/painel/perfil` e `/admin/perfil`, também pela pílula com o nome no topo): nome curto
  demais (recusar), salvar o nome e ver no cabeçalho, e-mail só para leitura, trocar o tema
  (claro, escuro, sistema) e sair. O RH vê a empresa dele sem poder mudar nada.
- Foto do perfil: enviar uma imagem, ver no cabeçalho, remover. Tentar um arquivo que não é
  imagem com extensão `.png` (tem que recusar com aviso).
- Logo da empresa (na página da empresa, só a KeroSeg): enviar uma logo larga e conferir que ela
  aparece inteira, sem cortar, no topo de `/v/[token]`, no cartão em `/admin` e no perfil do RH.
  Trocar e remover. Sem logo, voltam as iniciais.
- RH tentando abrir `/admin/perfil`: tem que ser mandado de volta.
- Nova eleição: na empresa com eleição encerrada (a do bloco 5 serve), criar a próxima. A página
  passa a mostrar a nova, e o link da antiga continua mostrando o resultado dela.
- Faça isso numa empresa sua, ou desfaça no fim (remover a logo e a foto, voltar o nome).

### 7. O resto do sistema (uma passada rápida, em 390 e 1440)
- Site: `/`, `/cipa`, `/setores`, `/treinamentos`, `/prazos`, `/glossario`, `/parceiros`,
  `/conteudo`, `/privacidade`. Galpão dos riscos, jogo dos EPIs, diagnóstico e o formulário de
  orçamento (não precisa enviar o WhatsApp; confira se o pedido aparece em `/admin/pedidos`).
- `/admin/eleicoes`, `/admin/pedidos`, `/admin/treinamentos`.
- Tema claro (seletor de tema) nas telas de votação, painel do RH e admin.
- `/entrar` sem estar logado, e `/painel` e `/admin` sem login (têm que mandar para `/entrar`).

## Limpeza

- Apague a empresa que você criou no bloco 1 (pela API, com a auditoria dela).
- Deixe os dados de teste padrão no lugar, para eu apresentar:
  ```powershell
  node scripts/dados-de-teste.mjs criar
  ```
- Me diga exatamente o que você criou e o que apagou no banco.

## Relatório

Uma tabela por bloco, com três colunas: **o que testei**, **resultado** (passou / falhou / não
testei) e **observação**. Depois:

1. Defeitos, do mais grave para o menos grave, com tela, passo a passo, esperado, obtido e o print.
2. Coisas que funcionam mas ficaram confusas ou feias, com print.
3. O que você **não** conseguiu testar e por quê.
4. O caminho completo de cada vídeo e de cada print.
5. Resultado de tipos, lint, testes, build e de `npm run test:e2e` (com o app rodando; ele cria e
   apaga as próprias empresas e não mexe nos dados de teste).

Seja direto: se algo falhou, diga que falhou. Não esconda falha atrás de "quase".
