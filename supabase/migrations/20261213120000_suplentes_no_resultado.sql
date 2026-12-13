-- A eleição passa a respeitar o número de suplentes escolhido no cadastro.
--   1. O resultado marcava como suplente "o mesmo número dos titulares". Agora usa eleicoes.suplentes.
--   2. Depois que a votação começa, o número de suplentes também não muda mais.
-- Só troca uma linha em cada função; o resto é igual ao que já estava no banco.

create or replace function public._resultado(p_eleicao_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_el public.eleicoes;
  v_total_funcionarios int;
  v_total_votos int;
begin
  select * into v_el from public.eleicoes where id = p_eleicao_id;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'link_invalido');
  end if;
  -- A regra mais importante: antes do fim, nenhuma contagem sai daqui.
  if now() <= v_el.fim then
    return jsonb_build_object('ok', false, 'erro', 'fora_do_periodo');
  end if;

  perform public.embaralhar_votos(p_eleicao_id);

  select count(*) into v_total_funcionarios from public.funcionarios f
  where f.empresa_id = v_el.empresa_id
    and (f.ativo or exists (select 1 from public.participacao p where p.eleicao_id = p_eleicao_id and p.funcionario_id = f.id));
  select count(*) into v_total_votos from public.votos where eleicao_id = p_eleicao_id;

  return (
    with contagem as (
      select c.id, c.apelido, f.nome, f.setor, f.admissao,
             (select count(*) from public.votos v where v.candidato_id = c.id) as votos
      from public.candidatos c
      join public.funcionarios f on f.id = c.funcionario_id
      where c.eleicao_id = p_eleicao_id
    ),
    ordenado as (
      -- Desempate por tempo de serviço (NR-5): quem foi admitido antes fica na frente.
      select *, row_number() over (order by votos desc, admissao asc, nome asc) as pos,
             count(*) over (partition by votos) as empatados
      from contagem
    )
    select jsonb_build_object(
      'ok', true,
      'total_votos', v_total_votos,
      'brancos', (select count(*) from public.votos where eleicao_id = p_eleicao_id and candidato_id is null),
      'participacao_pct', case when v_total_funcionarios = 0 then 0 else round(v_total_votos * 100.0 / v_total_funcionarios) end,
      'titulares', v_el.titulares,
      'linhas', coalesce((
        select jsonb_agg(jsonb_build_object(
          'candidato_id', id, 'apelido', apelido, 'nome', nome, 'setor', setor, 'votos', votos,
          'papel', case when pos <= v_el.titulares then 'titular' when pos <= v_el.titulares + v_el.suplentes then 'suplente' end,
          'desempate_por_tempo', empatados > 1
        ) order by pos)
        from ordenado
      ), '[]'::jsonb)
    )
  );
end;
$$;

create or replace function public._trava_eleicao() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if old.inicio <= now()
     and (new.inicio, new.fim, new.titulares, new.suplentes, new.token, new.empresa_id)
         is distinct from (old.inicio, old.fim, old.titulares, old.suplentes, old.token, old.empresa_id) then
    raise exception 'A votação já começou: o período não pode mais mudar.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- "create or replace" mantém as permissões: a _resultado continua fechada para quem é de fora.
