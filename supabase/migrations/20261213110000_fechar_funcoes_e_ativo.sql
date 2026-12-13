-- Ajustes depois dos avisos do Supabase e para o cadastro de funcionários.
--   1. As funções do voto deixam de ser chamáveis de fora: só o servidor do app (chave de
--      serviço) chama. Assim ninguém dribla o limite de tentativas por IP falando direto com a API.
--   2. Funcionário pode ser desativado (saiu da empresa) sem apagar o histórico: não entra
--      mais para votar e sai da lista de quem falta. Quem já votou continua contando.
--   3. Índices nas chaves estrangeiras e a política de perfis sem recálculo por linha.

-- ---------------------------------------------------------------- 1. funções do voto só pelo servidor

revoke execute on function
  public.iniciar_votacao(text, text, date, text), public.sessao_valida(uuid), public.registrar_voto(uuid, uuid),
  public.resultado_por_token(text)
from anon, authenticated;

-- Função que vem com o projeto novo do Supabase; ninguém de fora precisa chamá-la.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end;
$$;

-- ---------------------------------------------------------------- 2. funcionário ativo

alter table public.funcionarios add column ativo boolean not null default true;

create or replace function public.iniciar_votacao(p_token text, p_cpf_hash text, p_nascimento date, p_ip_hash text) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_el public.eleicoes;
  v_funcionario uuid;
  v_sessao uuid;
begin
  select * into v_el from public.eleicoes where token = p_token;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'link_invalido');
  end if;
  if now() < v_el.inicio or now() > v_el.fim then
    return jsonb_build_object('ok', false, 'erro', 'fora_do_periodo');
  end if;

  -- Limite de tentativas: 5 falhas por CPF e 20 por IP em 15 minutos.
  if (select count(*) from public.tentativas_acesso t
      where t.eleicao_id = v_el.id and t.cpf_hash = p_cpf_hash and not t.sucesso
        and t.criado_em > now() - interval '15 minutes') >= 5
     or (select count(*) from public.tentativas_acesso t
         where t.ip_hash = p_ip_hash and not t.sucesso
           and t.criado_em > now() - interval '15 minutes') >= 20 then
    return jsonb_build_object('ok', false, 'erro', 'bloqueado');
  end if;

  select f.id into v_funcionario from public.funcionarios f
  where f.empresa_id = v_el.empresa_id and f.cpf_hash = p_cpf_hash and f.nascimento = p_nascimento and f.ativo;

  insert into public.tentativas_acesso (eleicao_id, cpf_hash, ip_hash, sucesso)
  values (v_el.id, p_cpf_hash, p_ip_hash, v_funcionario is not null);

  -- A mesma resposta para CPF que não existe e para data errada.
  if v_funcionario is null then
    return jsonb_build_object('ok', false, 'erro', 'credenciais');
  end if;
  if exists (select 1 from public.participacao p where p.eleicao_id = v_el.id and p.funcionario_id = v_funcionario) then
    return jsonb_build_object('ok', false, 'erro', 'ja_votou');
  end if;

  delete from public.sessoes_voto where expira_em < now() - interval '1 hour';
  insert into public.sessoes_voto (eleicao_id, funcionario_id, expira_em)
  values (v_el.id, v_funcionario, now() + interval '15 minutes')
  returning id into v_sessao;

  return public._dados_sessao(v_sessao);
end;
$$;

create or replace function public.andamento(p_eleicao_id uuid) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_el public.eleicoes;
begin
  if not public._pode_ver_eleicao(p_eleicao_id) then
    raise exception 'Sem permissão para ver esta eleição.' using errcode = '42501';
  end if;
  select * into v_el from public.eleicoes where id = p_eleicao_id;
  if not found then
    return null;
  end if;

  return (
    with linhas as (
      select f.id, f.nome, f.setor, f.funcao, p.dia
      from public.funcionarios f
      left join public.participacao p on p.funcionario_id = f.id and p.eleicao_id = v_el.id
      where f.empresa_id = v_el.empresa_id and (f.ativo or p.dia is not null)
    )
    select jsonb_build_object(
      'total', (select count(*) from linhas),
      'votaram', (select count(*) from linhas where dia is not null),
      'por_setor', coalesce((
        select jsonb_agg(jsonb_build_object('setor', setor, 'total', total, 'votaram', votaram) order by setor)
        from (select setor, count(*) as total, count(dia) as votaram from linhas group by setor) s
      ), '[]'::jsonb),
      'linhas', coalesce((
        select jsonb_agg(jsonb_build_object('funcionario_id', id, 'nome', nome, 'setor', setor, 'funcao', funcao, 'votou_em', dia) order by nome)
        from linhas
      ), '[]'::jsonb),
      'bloqueios_hoje', (
        select count(*) / 5 from public.tentativas_acesso t
        where t.eleicao_id = v_el.id and not t.sucesso
          and (t.criado_em at time zone 'America/Sao_Paulo')::date = (now() at time zone 'America/Sao_Paulo')::date
      )
    )
  );
end;
$$;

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
          'papel', case when pos <= v_el.titulares then 'titular' when pos <= v_el.titulares * 2 then 'suplente' end,
          'desempate_por_tempo', empatados > 1
        ) order by pos)
        from ordenado
      ), '[]'::jsonb)
    )
  );
end;
$$;

-- ---------------------------------------------------------------- 3. índices e política

create index candidatos_funcionario on public.candidatos (funcionario_id);
create index eleicoes_empresa on public.eleicoes (empresa_id);
create index participacao_funcionario on public.participacao (funcionario_id);
create index perfis_empresa on public.perfis (empresa_id);
create index sessoes_voto_eleicao on public.sessoes_voto (eleicao_id);
create index sessoes_voto_funcionario on public.sessoes_voto (funcionario_id);
create index votos_candidato on public.votos (candidato_id);

drop policy cada_um_le_o_seu on public.perfis;
create policy cada_um_le_o_seu on public.perfis for select to authenticated
  using (user_id = (select auth.uid()));
