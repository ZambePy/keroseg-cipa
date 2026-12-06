# CLAUDE.md

Contexto para o Claude Code (e qualquer pessoa) que for mexer neste repositório.

## O projeto

Plataforma B2B da **KeroSeg** para a eleição da CIPA (NR-5) das empresas clientes dela. Os requisitos completos estão em `docs/requisitos.md`: leia antes de mudar qualquer regra.

Hoje o projeto é só o protótipo `prototipo/index.html`: um HTML único, sem build, com CSS e JS embutidos e os dados no `localStorage`.

## Regras que não podem quebrar

1. **Voto secreto.** Nada pode ligar um funcionário ao voto dele. `participacao` e `votos` ficam separados, sem coluna em comum, sem horário no voto, com ID aleatório e ordem embaralhada. A gravação dos dois acontece junta (`registrarVoto`).
2. **Sem resultado por setor.** Só a participação por setor.
3. **Cadastro travado** depois que a votação abre.
4. **Regras da NR-5:** mínimo de 50% / 1/3 / qualquer número por dia, desempate por tempo de serviço.
5. O produto sai **em nome da KeroSeg**.

## Estilo

- Textos da interface em português do Brasil, frases curtas e diretas, rótulos com só a primeira letra maiúscula.
- Identidade visual atual: verde de segurança (`#0b6b3a`), amarelo de sinalização (`#ffc915`) e branco; Barlow Condensed nos títulos, Barlow no texto. Trocar quando a KeroSeg mandar a marca oficial.
- Precisa funcionar bem no celular (a votação é feita principalmente pelo celular) e no tema escuro.
- Nada de cara de "feito por IA": sem gradiente roxo, sem emoji como ícone, sem texto de enchimento.

## Fluxo de trabalho

- Antes de mexer, conferir `git status`, `git log --oneline -5` e o branch atual.
- Commits pequenos, mensagens em português no formato `tipo: descrição` (ex.: `fix: espaçamento da cédula no celular`).
- Mensagens de commit sem `Co-Authored-By: Claude` e sem `Claude-Session`.
- Não fazer push, deploy, migration nem Edge Function sem o dono do projeto pedir: preparar e passar os comandos.

## Próxima fase (sistema real)

Next.js + Supabase (Postgres com RLS separando cada empresa) + Vercel, reaproveitando as telas do protótipo. O modelo de dados está em `docs/requisitos.md`.
