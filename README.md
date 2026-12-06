# KeroSeg · Eleição da CIPA

Plataforma B2B da **KeroSeg** para conduzir a eleição da CIPA (NR-5) das empresas clientes: cadastro da empresa, cadastro de funcionários e candidatos, votação pelo celular com voto secreto, acompanhamento da participação e apuração.

## Situação atual

| Fase | O que é | Status |
|---|---|---|
| 1. Protótipo | Telas navegáveis com dados de exemplo, num único HTML (`prototipo/index.html`) | Pronto para validar com o cliente |
| 2. Polimento | Espaçamentos, títulos, textos e acessibilidade do protótipo | Próximo passo |
| 3. Sistema real | Next.js + Supabase (Postgres, RLS) + Vercel, reaproveitando as telas | Depois da aprovação |

## Como abrir o protótipo

Abra `prototipo/index.html` no navegador. Não precisa instalar nada.

- **Painel KeroSeg** (`#keroseg`): cadastra empresas e gera a chave de acesso.
- **RH da empresa** (`#rh`): login com CNPJ e chave. O botão "Preencher" coloca os dados de teste.
- **Votar** (`#votar`): login com CPF e data de nascimento. A lista "Para testar" preenche um funcionário que ainda não votou.
- **Restaurar dados de exemplo**: no rodapé, volta tudo ao estado inicial.

Os dados do protótipo ficam no `localStorage` do navegador. Não existe back-end ainda.

## Documentação

- [`docs/requisitos.md`](docs/requisitos.md): o que o cliente pediu, as regras da NR-5 e o modelo de dados.
- [`CLAUDE.md`](CLAUDE.md): contexto e regras para quem for mexer no código (incluindo o Claude Code).
