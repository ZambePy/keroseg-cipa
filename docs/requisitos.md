# Requisitos · Eleição da CIPA KeroSeg

Levantados a partir dos áudios do cliente (KeroSeg) em 06/12/2026. O cliente quer ir por partes: esta é a **etapa 1**.

## Etapa 1 (atual)

### 1. Tela de quem vai votar
- A empresa manda **um link próprio** para os funcionários (ex.: `keroseg.com.br/cipa/<empresa>`).
- O funcionário entra com **CPF + data de nascimento**.
- Aparecem o **nome da empresa**, o **nome dele** e as **opções de voto** (apelido em destaque, nome completo embaixo, mais o voto em branco).
- Ele escolhe, confirma e recebe um comprovante. **Cada pessoa vota uma vez só.**
- Mensagens:
  - antes do início: "A votação ainda não começou" (com data e hora de início);
  - tentou votar de novo: "Você já votou";
  - depois do prazo: "O período de votação acabou", seguido do resultado.

### 2. Prazo da votação
- Cada votação tem **data e horário de início e de fim**, definidos pela KeroSeg.
- Fora desse período, o sistema não aceita voto.

### 3. Acesso da empresa (RH ou segurança do trabalho)
- Login com **CNPJ + chave de acesso** entregue pela KeroSeg.
- Durante a votação, mostra **só o andamento**: quem já votou, quem falta votar, a participação geral e por setor.
- **Não mostra** a contagem de votos, quem está ganhando nem nenhuma parcial.

### 4. Resultado
- O resultado aparece **só depois do fim do prazo**, e aí **todo mundo vê**: KeroSeg, RH e os próprios funcionários (pelo mesmo link de votação).
- O andamento (quem votou / quem falta) é só para o RH e a KeroSeg.

### 5. Painel KeroSeg (mínimo)
- Define o período de votação de cada empresa.
- Mostra o link de votação, a chave de acesso do RH e a participação.
- Vê o resultado depois do prazo.

## Etapas seguintes (o cliente vai pedir aos poucos)
- Painel completo do RH e da KeroSeg: o cliente gostou de algumas coisas do primeiro protótipo e de outras não, e vai detalhar.
- Cadastro de empresas, funcionários (incluindo importação por planilha) e candidatos pela interface.
- Identidade visual da KeroSeg: logotipo, fonte e cores próprias (referência: Instagram da empresa).
- Regras de participação mínima da NR-5 (50% / 1/3 / qualquer número por dia), se o cliente quiser que o sistema controle isso.
- Ata da eleição em PDF.

## Regras da NR-5 que valem desde já
- Voto secreto (item 5.5.3, alínea "h"). A eleição eletrônica precisa garantir segurança, confidencialidade e precisão do registro dos votos.
- Empate: fica com a vaga quem tem **mais tempo de serviço** (por isso o cadastro guarda a data de admissão).
- Documentos da eleição guardados por no mínimo **5 anos**.

## Modelo de dados

```
empresas       (id, razao_social, cnpj, chave_acesso_hash)
funcionarios   (id, empresa_id, cpf, nome, nascimento, setor, funcao, admissao)
candidatos     (id, empresa_id, funcionario_id, apelido)
eleicoes       (id, empresa_id, inicio timestamptz, fim timestamptz, titulares)
participacao   (eleicao_id, funcionario_id, dia)          -- quem votou; UNIQUE(eleicao_id, funcionario_id)
votos          (id uuid aleatório, eleicao_id, candidato_id NULL = branco)  -- sem CPF, sem funcionário, sem horário
```

O status da eleição vem do relógio: antes de `inicio` = agendada; entre `inicio` e `fim` = aberta; depois de `fim` = encerrada.

Regras do voto:
1. `participacao` e `votos` são gravados **na mesma transação**: ou os dois, ou nenhum.
2. `votos` não tem nenhuma coluna em comum com `participacao`: sem funcionário, sem CPF, sem horário exato. O ID é um UUID aleatório, nunca sequencial.
3. A ordem física dos votos não pode revelar a ordem de votação.
4. Logs do servidor nunca registram CPF junto com candidato.
5. A contagem de votos só pode ser lida depois de `fim` (no sistema real, garantido no banco, não só na tela).
6. O servidor confere o horário na hora de gravar o voto (não confiar no relógio do celular).
