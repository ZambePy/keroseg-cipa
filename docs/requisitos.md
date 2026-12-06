# Requisitos · Eleição da CIPA KeroSeg

Levantados a partir dos áudios do cliente (KeroSeg) em 06/12/2026.

## Perfis

| Perfil | Como entra | O que faz |
|---|---|---|
| KeroSeg (admin) | Login da KeroSeg | Cadastra empresas clientes pelo CNPJ e gera a chave de acesso do RH |
| RH da empresa | CNPJ + chave de acesso | Cadastra funcionários e candidatos, valida candidaturas, abre e encerra a votação, acompanha a participação, vê o resultado |
| Funcionário | CPF + data de nascimento | Vota uma vez e recebe um comprovante |

## O que o cliente pediu

1. Cada empresa cliente acessa pelo CNPJ, com chave de acesso.
2. Funcionários cadastrados com **CPF, setor e função**. Depois de gravados, ninguém altera.
3. Candidatos cadastrados com **nome e apelido** (nas empresas, os colegas conhecem a pessoa pelo apelido). O cadastro precisa ser validado antes de aparecer na votação.
4. Cada pessoa vota uma vez, e a contagem por candidato tem que ser exata.
5. Relatórios: quantos votaram, quem já votou, quem falta votar, participação por setor e se todo mundo já votou.
6. O sistema sai **em nome da KeroSeg**.

## Decisões tomadas

- **Voto secreto:** o RH sabe *quem* votou, nunca *em quem*. Ver "Modelo de dados".
- **Login do funcionário:** CPF + data de nascimento (só CPF seria fácil de fraudar).
- **Cadastro das empresas:** feito pela KeroSeg num painel admin (sem autocadastro).
- **Travamento:** quando a votação abre, funcionários e candidatos ficam travados.
- **Resultado por setor:** não existe. Só a *participação* por setor (num setor pequeno daria para deduzir os votos).

## Regras da NR-5 aplicadas

- Voto secreto (item 5.5.3, alínea "h"). A eleição eletrônica precisa garantir segurança, confidencialidade e precisão do registro dos votos.
- Participação mínima para apurar: **50%** no 1º dia, **1/3** no 2º dia, **qualquer número** no 3º dia. A apuração soma os votos de todos os dias.
- Empate: fica com a vaga quem tem **mais tempo de serviço** no estabelecimento (por isso o cadastro guarda a data de admissão).
- Documentos da eleição guardados por no mínimo **5 anos**.

## Modelo de dados

```
empresas       (id, razao_social, cnpj, chave_acesso_hash, criada_em)
funcionarios   (id, empresa_id, cpf, nome, nascimento, setor, funcao, admissao)
candidatos     (id, empresa_id, funcionario_id, apelido, status: pendente|aprovado|recusado)
eleicoes       (id, empresa_id, status: rascunho|aberta|insuficiente|encerrada, dia: 1..3, titulares)
participacao   (eleicao_id, funcionario_id, dia)          -- quem votou; UNIQUE(eleicao_id, funcionario_id)
votos          (id uuid aleatório, eleicao_id, candidato_id NULL = branco)  -- sem CPF, sem funcionário, sem horário
log_auditoria  (data, autor, acao)                        -- nunca junta CPF com candidato
```

Regras do voto:

1. `participacao` e `votos` são gravados **na mesma transação**: ou os dois, ou nenhum.
2. `votos` não tem nenhuma coluna em comum com `participacao`: sem funcionário, sem CPF, sem horário exato. O ID é um UUID aleatório, nunca sequencial.
3. A ordem física dos votos não pode revelar a ordem de votação.
4. Logs do servidor nunca registram CPF junto com candidato.
5. A contagem de votos só fica visível depois que a votação é encerrada com a participação mínima.

## Pendências para o sistema real

- Importar funcionários por planilha (CSV/XLSX).
- Link de votação próprio de cada empresa (o funcionário não escolhe a empresa).
- Revogar e gerar outra chave de acesso.
- Exportar a ata da eleição em PDF.
- Marca da KeroSeg (logo e cores oficiais): ainda não recebida.
