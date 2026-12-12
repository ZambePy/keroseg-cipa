-- Pedidos que chegam pelos formulários do site institucional (orçamento, turma de
-- treinamento e parceria). Só o servidor grava, com a chave de serviço: a RLS fica
-- ligada e sem política, então nem o navegador nem um usuário logado leem a tabela.
-- AINDA NÃO APLICADA: aplicar junto com o banco da Fase 1.
create table if not exists public.pedidos_site (
  id uuid primary key,
  origem text not null check (origem in ('orcamento', 'treinamento', 'parceria')),
  nome text not null,
  telefone text not null,
  campos jsonb not null default '[]'::jsonb,
  recebido_em timestamptz not null default now()
);

create index if not exists pedidos_site_recebido_em on public.pedidos_site (recebido_em desc);

alter table public.pedidos_site enable row level security;
