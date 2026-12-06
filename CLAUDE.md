# CLAUDE.md

Contexto para o Claude Code (e qualquer pessoa) que for mexer neste repositório.

## O projeto

Plataforma B2B da **KeroSeg** para a eleição da CIPA (NR-5) das empresas clientes dela. Os requisitos completos estão em `docs/requisitos.md`: leia antes de mudar qualquer regra.

Hoje o projeto é só o protótipo `prototipo/index.html`: um HTML único, sem build, com CSS e JS embutidos e os dados no `localStorage`.

## Regras que não podem quebrar

1. **Voto secreto.** Nada pode ligar um funcionário ao voto dele. `participacao` e `votos` ficam separados, sem coluna em comum, sem horário no voto, com ID aleatório e ordem embaralhada. A gravação dos dois acontece junta (`registrarVoto`).
2. **Uma pessoa, um voto.** Login com CPF + data de nascimento; quem já votou não vota de novo.
3. **Prazo.** Cada votação tem início e fim. Fora do período, não aceita voto e mostra a mensagem certa.
4. **Resultado só depois do prazo**, e aí visível para todos (KeroSeg, RH e funcionários). Antes disso, ninguém vê contagem nem parcial, nem o RH.
5. **O RH vê só o andamento**: quem votou, quem falta, participação geral e por setor. Nunca resultado por setor.
6. Desempate por tempo de serviço (NR-5).
7. O produto sai **em nome da KeroSeg**.
8. **Escopo por etapas.** O cliente pede aos poucos. Não adicionar telas ou funções que não estejam em `docs/requisitos.md` sem o dono do projeto pedir.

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
