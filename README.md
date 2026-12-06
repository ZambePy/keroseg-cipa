# KeroSeg · Eleição da CIPA

Plataforma B2B da **KeroSeg** para conduzir a eleição da CIPA (NR-5) das empresas clientes: cadastro da empresa, cadastro de funcionários e candidatos, votação pelo celular com voto secreto, acompanhamento da participação e apuração.

## Situação atual

| Fase | O que é | Status |
|---|---|---|
| 1. Protótipo | Votação por link, prazo, acesso do RH só ao andamento e resultado depois do prazo, num único HTML (`prototipo/index.html`) | Etapa 1 pronta para validar |
| 2. Polimento | Espaçamentos, títulos, textos e acessibilidade do protótipo | Próximo passo |
| 3. Sistema real | Next.js + Supabase (Postgres, RLS) + Vercel, reaproveitando as telas | Depois da aprovação |

## Como abrir o protótipo

Abra `prototipo/index.html` no navegador. Não precisa instalar nada.

- **Votar** (`#votar-e1`, `#votar-e2`): o link de cada empresa. Login com CPF e data de nascimento. A lista "Para testar" preenche um funcionário que ainda não votou.
- **Acesso da empresa** (`#empresa`): RH ou segurança do trabalho, com CNPJ e chave. Mostra só quem votou e quem falta; o resultado aparece depois do prazo. O botão "Preencher" coloca os dados de teste.
- **Painel KeroSeg** (`#keroseg`): define o início e o fim da votação de cada empresa e mostra o link e a chave de acesso.
- **Simular horário** (faixa amarela no topo): mostra como fica antes do início, durante a votação e depois do prazo.
- **Restaurar dados de exemplo**: no rodapé, volta tudo ao estado inicial.

Os dados do protótipo ficam no `localStorage` do navegador. Não existe back-end ainda.

## Documentação

- [`docs/requisitos.md`](docs/requisitos.md): o que o cliente pediu, as regras da NR-5 e o modelo de dados.
- [`docs/empresa.md`](docs/empresa.md): quem é a KeroSeg, serviços e tom de voz.
- [`docs/identidade-visual.md`](docs/identidade-visual.md): logotipos, cores, fontes e padrões visuais da KeroSeg.
- `assets/marca/`: logotipos e apresentação institucional da KeroSeg.
- `assets/referencias/`: referências do Instagram.
- [`CLAUDE.md`](CLAUDE.md): contexto e regras para quem for mexer no código (incluindo o Claude Code).
