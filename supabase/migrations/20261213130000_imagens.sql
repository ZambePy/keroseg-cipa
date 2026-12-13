-- Imagens da plataforma: logo da empresa cliente e foto do perfil de quem usa o painel.
-- Um bucket só, público para leitura pelo endereço (a logo aparece na tela de votação, sem login).
-- Ninguém de fora grava nem lista: não há política no storage.objects, e o servidor usa a chave de serviço.
-- O "if" existe porque os testes rodam num Postgres sem o Storage do Supabase.
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('imagens', 'imagens', true, 1048576, array['image/png', 'image/jpeg', 'image/webp'])
    on conflict (id) do update
      set public = excluded.public,
          file_size_limit = excluded.file_size_limit,
          allowed_mime_types = excluded.allowed_mime_types;
  end if;
end
$$;
