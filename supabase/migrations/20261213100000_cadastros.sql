-- Campos de cadastro pedidos para o uso real (docs/prompt-producao.md, etapas 1, 4 e 6).
-- Só colunas novas, todas opcionais ou com padrão. Não muda nenhuma regra do voto.

alter table public.empresas
  add column nome_fantasia text,
  add column cidade text,
  add column uf text check (uf is null or uf ~ '^[A-Z]{2}$'),
  add column email_rh text,
  add column logo_path text,
  add constraint empresas_cnpj_so_digitos check (cnpj ~ '^[0-9]{14}$');

alter table public.perfis
  add column nome text,
  add column foto_path text;

alter table public.eleicoes
  add column suplentes int not null default 0 check (suplentes >= 0);

alter table public.candidatos
  add column foto_path text;
