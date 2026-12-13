# Handoff de 13/12/2026: a eleição da CIPA fora da demonstração

Onde o projeto está depois do trabalho descrito em `docs/prompt-producao.md`, o que foi decidido,
o que falta e o que conferir antes da primeira eleição de verdade.

## Em uma frase

Com as chaves no `.env.local`, a eleição da CIPA roda inteira no Supabase (projeto `kerosegg`,
São Paulo): a KeroSeg cadastra empresa, funcionários, eleição e candidatos; o funcionário vota pelo
celular; o RH acompanha; o resultado sai depois do fim. Sem as chaves, o app continua na
demonstração. Os treinamentos e as perícias ficaram fora desta rodada.

## O que existe

| Parte | Estado |
|---|---|
| Banco (11 tabelas, RLS em todas, funções do voto) | Aplicado no `kerosegg`: 5 migrations |
| Login por link no e-mail (Supabase Auth) | Funcionando. Ninguém se cadastra sozinho |
| Cadastro de empresa (CNPJ validado, auditoria) | Testado no navegador contra o banco real |
| Funcionários: planilha CSV com prévia e erro por linha, incluir, editar, desativar | Testado no navegador contra o banco real |
| Eleição, candidatos, link e QR code | Testado no navegador contra o banco real |
| Nova eleição depois de uma encerrada | Testado no navegador contra o banco real |
| Votação pelo celular, voto único, resultado depois do fim, desempate | Testado no navegador contra o banco real |
| Painel do RH (só participação) | Testado no navegador contra o banco real |
| Perfil (nome, tema, sair) | Testado no navegador contra o banco real |
| Logo da empresa e foto do perfil | Código pronto. Depende do bucket `imagens` (migration `20261213130000_imagens.sql`) |
| Dados de teste e acesso sem e-mail | `scripts/dados-de-teste.mjs` e `scripts/acesso.mjs` |

Migrations, na ordem: `pedidos_site`, `fase1_banco`, `cadastros`, `fechar_funcoes_e_ativo`,
`suplentes_no_resultado`, `imagens`. Confira no conector do Supabase quais já estão aplicadas.

## Decisões tomadas

- **Projeto Supabase em São Paulo** (`sa-east-1`), organização `keroseg`.
- **Data de nascimento em claro**, para a KeroSeg conferir o cadastro. O CPF nunca é guardado:
  fica o HMAC-SHA256 com `CPF_HMAC_SECRET` e os cinco últimos dígitos para exibição.
- **Funções do voto só pelo servidor.** `iniciar_votacao`, `registrar_voto` e
  `resultado_por_token` não aceitam chamada de fora; o Next chama com a chave de serviço.
- **O período trava por gatilho** quando a votação começa (início, fim, titulares, suplentes,
  link e empresa). Não existe uma função `definir_periodo`: é um `update` que o gatilho confere.
- **Candidatos só antes de abrir.** Depois de aberta, a lista não muda.
- **Funcionário desativado** não entra para votar e sai das contas, a não ser que já tenha votado.
- **Suplentes:** o resultado usa o número do cadastro da eleição.
- **Planilha só em CSV** (o Excel salva nesse formato). XLSX ficou para depois.
- **Convite do RH por e-mail** ficou para quando houver domínio. Até lá, a conta do RH é criada
  com `scripts/acesso.mjs`.
- **Dados de teste por script**, e não por um `seed-teste.sql`: o hash do CPF depende do segredo
  de cada ambiente, e SQL puro não tem como calcular.
- **Imagens num bucket público** (`imagens`), com nome de arquivo aleatório. A logo precisa abrir
  sem login na tela de votação. A foto do perfil usa o mesmo bucket: o endereço não é adivinhável,
  mas quem tiver o endereço abre a imagem.
- **Logo da empresa cliente sobre um quadrado branco**, encaixada inteira (não cortada). A regra
  de "logo sem plaquinha branca" do `CLAUDE.md` vale para a marca da KeroSeg.
- **`mock.ts` e `seed.ts` continuam no repositório.** Os treinamentos, a prévia na Vercel e os
  testes do banco usam o mesmo seed. Com o banco ligado, eles não são usados.
- **Página `/design`** só abre em desenvolvimento.

## Como rodar do zero (PowerShell)

```powershell
npm install
Copy-Item .env.example .env.local
notepad .env.local          # preencha as quatro chaves do Supabase; veja docs/banco.md
npm run dev                 # http://localhost:3000
```

Para ter o que testar:

```powershell
node scripts/dados-de-teste.mjs criar            # empresa fictícia, 15 funcionários, eleição aberta
node scripts/acesso.mjs seu-email@exemplo.com    # link de acesso de uso único para a KeroSeg
node scripts/acesso.mjs rh-teste@keroseg.example # link para o RH da empresa de teste
node scripts/dados-de-teste.mjs apagar           # tira tudo antes de usar com cliente
```

Checagens: `npx tsc --noEmit`, `npx eslint src tests`, `npm test`, `npm run build`.

## O que falta

**Antes da primeira eleição real**

- Domínio, e-mail da empresa e Resend como remetente do Supabase. Sem isso o e-mail de acesso
  sai pelo serviço de teste do Supabase: cerca de 2 por hora, e cai em spam.
- Chaves do Supabase na Vercel e as URLs de retorno do login com o domínio definitivo.
- Supabase no plano pago antes da eleição: projeto gratuito pode ser pausado por falta de uso.
- Revisão da KeroSeg nos textos de norma (NR-5 no painel do RH, privacidade, site).
- Decidir por quanto tempo os dados ficam guardados (a NR-5 pede os documentos por 5 anos).
- Apagar os dados de teste do banco.

**Do plano original, ainda não feito**

- Testes de navegador do repositório (`tests/e2e/`): foram escritos para a demonstração e nunca
  rodaram neste computador. Precisam ser refeitos para o banco com os dados de teste.
- Editar os dados de uma empresa já cadastrada e arquivar empresa ou eleição.
- `README.md`: tem mudanças locais do dono sem commit; não foi tocado.

**Propostas, esperando o dono decidir** (esforço: P = horas, M = um dia, G = alguns dias)

| Proposta | Esforço |
|---|---|
| Login com e-mail e senha, para não depender do e-mail de acesso | P |
| Foto do candidato na cédula | P (o banco já tem a coluna) |
| Comprovante de voto em imagem para guardar | P |
| Editar e arquivar empresa e eleição, com histórico | M |
| Ata da eleição em PDF com os campos da NR-5 | M (o conteúdo da ata precisa da KeroSeg) |
| Aviso por e-mail ao RH quando abre e 24 h antes de fechar | M (precisa do Resend e de um agendador) |
| Planilha XLSX | P |
| Revisão de acessibilidade nos dois temas | M |

**Pontos para o Tales confirmar**

- Candidato com zero votos aparece como suplente quando sobra vaga. É assim que ele quer?
- A marca da metade no painel do RH é só referência; quem decide se a participação basta é a KeroSeg.

## Lista da primeira eleição real

Antes de cadastrar

- [ ] Dados de teste apagados (`node scripts/dados-de-teste.mjs apagar`) e nenhuma empresa fictícia na lista.
- [ ] `CPF_HMAC_SECRET` guardado em lugar seguro, fora do computador. Se ele se perder ou mudar,
      nenhum funcionário já cadastrado consegue entrar para votar.
- [ ] Endereço do site em `NEXT_PUBLIC_APP_URL` é o definitivo: é ele que vai no link e no QR code.

Cadastro

- [ ] CNPJ e razão social conferem com o cartão do CNPJ.
- [ ] Planilha importada sem linha com erro; o total de "Cadastrados" bate com a folha da empresa.
- [ ] Quem saiu da empresa está desativado; quem entrou está incluído.
- [ ] Período em horário de Brasília, cobrindo todos os turnos (inclusive o noturno).
- [ ] Número de titulares e de suplentes conforme o dimensionamento da NR-5 para a empresa.
- [ ] Candidatos conferidos com a lista de inscritos, com o nome que vai na cédula.
- [ ] Tudo isso feito **antes** do início: depois de aberta, período e candidatos não mudam.

Um dia antes

- [ ] Abrir o link no celular: aparece "ainda não começou", com a data certa e o nome da empresa.
- [ ] Testar o QR code do cartaz impresso com a câmera de um celular.
- [ ] O RH entrou no painel e vê só a empresa dele.

Durante

- [ ] Um funcionário de confiança vota logo no começo e confirma que recebeu o comprovante.
- [ ] O RH acompanha quem falta. Ninguém, nem a KeroSeg, vê contagem antes do fim.
- [ ] Funcionário que não consegue entrar: conferir CPF e data de nascimento no cadastro. Depois de
      cinco erros seguidos, o acesso daquele CPF fica bloqueado por 15 minutos.

Depois do fim

- [ ] O link mostra o resultado e não aceita mais voto.
- [ ] Total de votos igual ao número de pessoas que votaram no painel.
- [ ] Empates resolvidos por tempo de serviço, como a NR-5 pede.
- [ ] Resultado guardado (print ou PDF da página) junto com a ata da eleição.
