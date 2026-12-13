-- Fase 1: banco da eleição da CIPA (docs/prompt-sistema-real.md).
-- Aplicada no projeto `kerosegg` (sa-east-1) em 12/12/2026. As regras daqui são testadas em
-- tests/unit/banco.test.ts com um Postgres embutido (PGlite).
--
-- Regras que este arquivo garante:
--   1. Voto secreto: `participacao` (quem votou) e `votos` (em quem) não têm coluna em
--      comum; `votos` não tem funcionário, CPF, horário nem sequência; ninguém lê `votos`.
--   2. Uma pessoa, um voto: a chave primária de `participacao`.
--   3. Prazo: conferido com o relógio do banco (now()), nunca o do celular.
--   4. Resultado só depois do fim; antes disso nenhuma função devolve contagem.
--   5. O RH vê só o andamento da própria empresa.
--   6. Desempate por tempo de serviço (admissão mais antiga).

-- ---------------------------------------------------------------- tabelas

create table public.empresas (
  id uuid primary key default gen_random_uuid(),
  razao_social text not null,
  cnpj text not null unique,
  criada_em timestamptz not null default now()
);

create table public.perfis (
  user_id uuid primary key references auth.users (id) on delete cascade,
  papel text not null check (papel in ('keroseg', 'rh')),
  empresa_id uuid references public.empresas (id) on delete cascade,
  check ((papel = 'keroseg' and empresa_id is null) or (papel = 'rh' and empresa_id is not null))
);

create table public.funcionarios (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas (id) on delete cascade,
  nome text not null,
  cpf_hash text not null, -- HMAC-SHA256(cpf, CPF_HMAC_SECRET); o CPF em texto nunca é guardado
  cpf_final text not null, -- só para exibir: ***.870-26
  nascimento date not null,
  setor text not null,
  funcao text not null,
  admissao date not null,
  unique (empresa_id, cpf_hash)
);

create table public.eleicoes (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas (id) on delete cascade,
  token text not null unique check (char_length(token) >= 12), -- vai no link /v/[token]
  inicio timestamptz not null,
  fim timestamptz not null,
  titulares int not null check (titulares >= 1),
  encerrada_embaralhada boolean not null default false,
  check (fim > inicio)
);

create table public.candidatos (
  id uuid primary key default gen_random_uuid(),
  eleicao_id uuid not null references public.eleicoes (id) on delete cascade,
  funcionario_id uuid not null references public.funcionarios (id) on delete cascade,
  apelido text not null,
  unique (eleicao_id, funcionario_id)
);

-- Quem votou: só a data, sem hora.
create table public.participacao (
  eleicao_id uuid not null references public.eleicoes (id) on delete cascade,
  funcionario_id uuid not null references public.funcionarios (id) on delete cascade,
  dia date not null,
  primary key (eleicao_id, funcionario_id)
);

-- O voto: SEM funcionário, SEM CPF, SEM horário, SEM sequência. candidato_id nulo = branco.
create table public.votos (
  id uuid primary key default gen_random_uuid(),
  eleicao_id uuid not null references public.eleicoes (id) on delete cascade,
  candidato_id uuid references public.candidatos (id) on delete cascade
);
create index votos_eleicao on public.votos (eleicao_id);

-- Sessão de voto de uso único (15 minutos). É apagada quando o voto é gravado.
create table public.sessoes_voto (
  id uuid primary key default gen_random_uuid(),
  eleicao_id uuid not null references public.eleicoes (id) on delete cascade,
  funcionario_id uuid not null references public.funcionarios (id) on delete cascade,
  expira_em timestamptz not null
);

create table public.tentativas_acesso (
  id bigint generated always as identity primary key,
  eleicao_id uuid not null references public.eleicoes (id) on delete cascade,
  cpf_hash text not null,
  ip_hash text not null,
  criado_em timestamptz not null default now(),
  sucesso boolean not null
);
create index tentativas_por_cpf on public.tentativas_acesso (eleicao_id, cpf_hash, criado_em);
create index tentativas_por_ip on public.tentativas_acesso (ip_hash, criado_em);

-- Nunca guardar CPF e candidato juntos aqui.
create table public.auditoria (
  id bigint generated always as identity primary key,
  quando timestamptz not null default now(),
  autor uuid,
  acao text not null,
  detalhe jsonb not null default '{}'::jsonb
);

-- ---------------------------------------------------------------- quem é quem

create function public.meu_papel() returns text
language sql stable security definer set search_path = public, pg_temp as $$
  select papel from public.perfis where user_id = auth.uid()
$$;

create function public.minha_empresa() returns uuid
language sql stable security definer set search_path = public, pg_temp as $$
  select empresa_id from public.perfis where user_id = auth.uid()
$$;

-- KeroSeg vê todas; o RH, só a eleição da própria empresa; o servidor (chave de serviço) também.
create function public._pode_ver_eleicao(p_eleicao_id uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(auth.role() = 'service_role', false)
      or coalesce(public.meu_papel() = 'keroseg', false)
      or exists (
        select 1 from public.eleicoes e
        where e.id = p_eleicao_id and public.meu_papel() = 'rh' and e.empresa_id = public.minha_empresa()
      )
$$;

-- ---------------------------------------------------------------- RLS

alter table public.empresas enable row level security;
alter table public.perfis enable row level security;
alter table public.funcionarios enable row level security;
alter table public.eleicoes enable row level security;
alter table public.candidatos enable row level security;
alter table public.participacao enable row level security;
alter table public.votos enable row level security;
alter table public.sessoes_voto enable row level security;
alter table public.tentativas_acesso enable row level security;
alter table public.auditoria enable row level security;

create policy keroseg_tudo on public.empresas for all to authenticated
  using (public.meu_papel() = 'keroseg') with check (public.meu_papel() = 'keroseg');
create policy rh_le_a_propria on public.empresas for select to authenticated
  using (public.meu_papel() = 'rh' and id = public.minha_empresa());

create policy keroseg_tudo on public.perfis for all to authenticated
  using (public.meu_papel() = 'keroseg') with check (public.meu_papel() = 'keroseg');
create policy cada_um_le_o_seu on public.perfis for select to authenticated
  using (user_id = auth.uid());

create policy keroseg_tudo on public.funcionarios for all to authenticated
  using (public.meu_papel() = 'keroseg') with check (public.meu_papel() = 'keroseg');
create policy rh_le_a_propria on public.funcionarios for select to authenticated
  using (public.meu_papel() = 'rh' and empresa_id = public.minha_empresa());

create policy keroseg_tudo on public.eleicoes for all to authenticated
  using (public.meu_papel() = 'keroseg') with check (public.meu_papel() = 'keroseg');
create policy rh_le_a_propria on public.eleicoes for select to authenticated
  using (public.meu_papel() = 'rh' and empresa_id = public.minha_empresa());

create policy keroseg_tudo on public.candidatos for all to authenticated
  using (public.meu_papel() = 'keroseg') with check (public.meu_papel() = 'keroseg');
create policy rh_le_a_propria on public.candidatos for select to authenticated
  using (
    public.meu_papel() = 'rh'
    and exists (select 1 from public.eleicoes e where e.id = eleicao_id and e.empresa_id = public.minha_empresa())
  );

create policy keroseg_le on public.auditoria for select to authenticated
  using (public.meu_papel() = 'keroseg');

-- votos, participacao, sessoes_voto e tentativas_acesso: nenhuma política e nenhum
-- privilégio. Só as funções abaixo (security definer) chegam nelas.
revoke all on public.votos, public.participacao, public.sessoes_voto, public.tentativas_acesso from public, anon, authenticated;
revoke all on public.auditoria from public, anon;

-- ---------------------------------------------------------------- travas depois que a votação abre

create function public._trava_eleicao() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if old.inicio <= now()
     and (new.inicio, new.fim, new.titulares, new.token, new.empresa_id)
         is distinct from (old.inicio, old.fim, old.titulares, old.token, old.empresa_id) then
    raise exception 'A votação já começou: o período não pode mais mudar.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger trava_eleicao before update on public.eleicoes
  for each row execute function public._trava_eleicao();

create function public._trava_candidatos() returns trigger
language plpgsql set search_path = public, pg_temp as $$
declare
  v_eleicao uuid := coalesce(new.eleicao_id, old.eleicao_id);
begin
  if exists (select 1 from public.eleicoes e where e.id = v_eleicao and e.inicio <= now()) then
    raise exception 'A votação já começou: os candidatos não podem mais mudar.' using errcode = 'P0001';
  end if;
  return coalesce(new, old);
end;
$$;
create trigger trava_candidatos before insert or update or delete on public.candidatos
  for each row execute function public._trava_candidatos();

-- ---------------------------------------------------------------- votação

-- O que a cédula precisa: nome do eleitor, empresa e candidatos. Nulo se a sessão não vale.
create function public._dados_sessao(p_sessao_id uuid) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'ok', true,
    'sessao_id', s.id,
    'funcionario_id', f.id,
    'nome', f.nome,
    'empresa', emp.razao_social,
    'expira_em', s.expira_em,
    'candidatos', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.id, 'apelido', c.apelido, 'nome', cf.nome, 'setor', cf.setor) order by c.apelido)
      from public.candidatos c
      join public.funcionarios cf on cf.id = c.funcionario_id
      where c.eleicao_id = s.eleicao_id
    ), '[]'::jsonb)
  )
  from public.sessoes_voto s
  join public.funcionarios f on f.id = s.funcionario_id
  join public.eleicoes e on e.id = s.eleicao_id
  join public.empresas emp on emp.id = e.empresa_id
  where s.id = p_sessao_id and s.expira_em > now()
$$;

-- Entrada do eleitor. Devolve sempre jsonb (nunca exceção), para a tentativa ficar gravada.
create function public.iniciar_votacao(p_token text, p_cpf_hash text, p_nascimento date, p_ip_hash text) returns jsonb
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
  where f.empresa_id = v_el.empresa_id and f.cpf_hash = p_cpf_hash and f.nascimento = p_nascimento;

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

create function public.sessao_valida(p_sessao_id uuid) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(public._dados_sessao(p_sessao_id), jsonb_build_object('ok', false, 'erro', 'sessao_invalida'))
$$;

-- O único caminho de escrita do voto. Uma transação: valida tudo, grava a participação
-- (a chave primária impede o segundo voto), grava o voto e apaga a sessão.
create function public.registrar_voto(p_sessao_id uuid, p_candidato_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_s public.sessoes_voto;
  v_el public.eleicoes;
begin
  select * into v_s from public.sessoes_voto where id = p_sessao_id for update;
  if not found or v_s.expira_em < now() then
    return jsonb_build_object('ok', false, 'erro', 'sessao_invalida');
  end if;

  select * into v_el from public.eleicoes where id = v_s.eleicao_id;
  if now() < v_el.inicio or now() > v_el.fim then
    return jsonb_build_object('ok', false, 'erro', 'fora_do_periodo');
  end if;
  if p_candidato_id is not null
     and not exists (select 1 from public.candidatos c where c.id = p_candidato_id and c.eleicao_id = v_el.id) then
    return jsonb_build_object('ok', false, 'erro', 'candidato_invalido');
  end if;

  begin
    insert into public.participacao (eleicao_id, funcionario_id, dia)
    values (v_el.id, v_s.funcionario_id, (now() at time zone 'America/Sao_Paulo')::date);
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'erro', 'ja_votou');
  end;

  insert into public.votos (eleicao_id, candidato_id) values (v_el.id, p_candidato_id);
  delete from public.sessoes_voto where id = v_s.id;

  -- O comprovante é sorteado na hora e não fica gravado em lugar nenhum.
  return jsonb_build_object('ok', true, 'comprovante', 'CIPA-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)));
end;
$$;

-- ---------------------------------------------------------------- andamento (RH e KeroSeg)

-- Quem votou e quem falta. Nunca devolve contagem de votos.
create function public.andamento(p_eleicao_id uuid) returns jsonb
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
      where f.empresa_id = v_el.empresa_id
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

-- ---------------------------------------------------------------- resultado (só depois do fim)

-- Depois do fim, regrava os votos da eleição em ordem aleatória e com IDs novos, para
-- apagar qualquer rastro da ordem em que foram gravados. Roda uma vez por eleição.
create function public.embaralhar_votos(p_eleicao_id uuid) returns void
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_candidatos uuid[];
begin
  perform 1 from public.eleicoes
  where id = p_eleicao_id and fim < now() and not encerrada_embaralhada
  for update;
  if not found then
    return;
  end if;

  select array_agg(candidato_id order by random()) into v_candidatos from public.votos where eleicao_id = p_eleicao_id;
  delete from public.votos where eleicao_id = p_eleicao_id;
  insert into public.votos (eleicao_id, candidato_id)
  select p_eleicao_id, c from unnest(coalesce(v_candidatos, '{}'::uuid[])) as c;

  update public.eleicoes set encerrada_embaralhada = true where id = p_eleicao_id;
end;
$$;

create function public._resultado(p_eleicao_id uuid) returns jsonb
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

  select count(*) into v_total_funcionarios from public.funcionarios where empresa_id = v_el.empresa_id;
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

-- Para o RH e a KeroSeg (logados).
create function public.resultado(p_eleicao_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  if not public._pode_ver_eleicao(p_eleicao_id) then
    raise exception 'Sem permissão para ver esta eleição.' using errcode = '42501';
  end if;
  return public._resultado(p_eleicao_id);
end;
$$;

-- Para quem votou: público pelo link, também só depois do fim (decisão do dono).
create function public.resultado_por_token(p_token text) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_id uuid;
begin
  select id into v_id from public.eleicoes where token = p_token;
  if v_id is null then
    return jsonb_build_object('ok', false, 'erro', 'link_invalido');
  end if;
  return public._resultado(v_id);
end;
$$;

-- ---------------------------------------------------------------- quem pode chamar o quê

revoke all on function
  public._pode_ver_eleicao(uuid), public._dados_sessao(uuid), public._resultado(uuid), public.embaralhar_votos(uuid),
  public._trava_eleicao(), public._trava_candidatos(),
  public.meu_papel(), public.minha_empresa(),
  public.iniciar_votacao(text, text, date, text), public.sessao_valida(uuid), public.registrar_voto(uuid, uuid),
  public.andamento(uuid), public.resultado(uuid), public.resultado_por_token(text)
from public, anon, authenticated;

-- Usadas pelas políticas de RLS, que rodam com o papel de quem consulta.
grant execute on function public.meu_papel(), public.minha_empresa() to authenticated;

-- O eleitor não tem conta: entra, vota e vê o resultado (depois do fim) sem login.
grant execute on function
  public.iniciar_votacao(text, text, date, text), public.sessao_valida(uuid), public.registrar_voto(uuid, uuid),
  public.resultado_por_token(text)
to anon, authenticated, service_role;

grant execute on function public.andamento(uuid), public.resultado(uuid) to authenticated, service_role;
