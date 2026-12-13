-- Gerado por src/lib/dados/seed-sql.ts (npm run db:seed-sql). Não editar à mão.
-- Dados de demonstração, só para desenvolvimento. CPFs de teste, com o segredo de desenvolvimento.

-- O seed grava candidatos e votos de eleições que já começaram: desliga as travas só aqui.
set session_replication_role = replica;

insert into public.empresas (id, razao_social, cnpj, criada_em) values
  ('62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Metalúrgica Boa Vista Ltda.', '48291736000192', '2026-11-02'),
  ('bccc613f-3ffd-4baf-8c33-2d70d1cbb818', 'Transportes Rio Claro S.A.', '19374652000114', '2026-11-10'),
  ('d0f30f57-c9a9-4f16-8282-598cca634fda', 'Construtora Vale Verde Ltda.', '27583914000189', '2026-10-20');

insert into public.funcionarios (id, empresa_id, nome, cpf_hash, cpf_final, nascimento, setor, funcao, admissao) values
  ('550b2339-d661-4a85-82dc-0772d5e7b741', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Sérgio Aparecido Lima', '95d3f7f711d5dedc5f48fa661f3c9c23733b4a7177f6e5b09217985ccc81cd6b', '***.870-26', '1979-03-14', 'Produção', 'Operador de prensa', '2009-02-02'),
  ('e6dbbeb9-9f56-4307-85a7-890f48340a77', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Maria Aparecida Santos', 'f25775fb26c93d2a834739d3b7add1b768d0cab40b9c9cd8a47ebe64e3bbacf1', '***.599-21', '1984-07-22', 'Administrativo', 'Assistente de RH', '2012-05-14'),
  ('f89fa10f-568d-49da-8d9d-085e74ecff2d', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Rodrigo Alves Pereira', '95dda2a1169b4c3a01a8d18ce6ae312464007dc6d95da9ddc200e9a7e99891b8', '***.328-16', '1991-11-03', 'Manutenção', 'Mecânico industrial', '2016-08-01'),
  ('e02ba009-acb5-4722-809e-cb26d57dffd0', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Edinaldo Souza Rocha', 'c704012de76b0b6fb7f24883252e9f8e469cfb02089365fbbeaa6ed41db12601', '***.057-74', '1975-01-30', 'Produção', 'Soldador', '2005-03-21'),
  ('a8ecfb1e-0c69-45af-8bcd-d0858e49207e', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Josias Ferreira Nunes', '79a29dbc890b068df04dacba34c1e35f170aa0ac11bda21c70b9144067c9b41f', '***.786-08', '1988-09-09', 'Logística', 'Conferente', '2014-10-06'),
  ('eaf7c36c-19f6-4406-8e5b-8d31da61b3eb', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Juliana Mendes Costa', '5fe38f41e89480d6c3db43fdb9914b3e823c3289f6c203a30f1680b7a29490a1', '***.515-00', '1995-04-17', 'Administrativo', 'Analista financeira', '2021-01-11'),
  ('7f75f1ec-98cb-4199-8a2e-9250bf5bc1de', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Antônio Carlos Batista', '3301830285e2fa0bf5ee830be22d3bcabf261c61f3c8afc0a8737db2c0bc34fb', '***.244-50', '1969-12-05', 'Produção', 'Líder de turno', '2001-06-18'),
  ('ebbd227c-2f71-419e-8ab7-aca599dce561', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Fernanda Oliveira Prado', '73b0a778d175426410d34e594827da390970e8364f4298fbc7f1d90847dc641b', '***.973-56', '1993-02-26', 'Logística', 'Operadora de empilhadeira', '2019-04-01'),
  ('216898d3-bf06-4da7-802a-625510d3c5d1', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Wellington Ribeiro Dias', '8d638d946b9c47830c1223016e11fa8427f7de3479665afb84771a202bfad0c9', '***.702-29', '1990-06-12', 'Manutenção', 'Eletricista', '2017-09-04'),
  ('97c1ad56-3748-42fa-8f05-d472db3190c8', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Patrícia Gomes Vieira', '4a6037e20935aba9d7b366835580ad282300b3df84d916c99ee0d306cfbd2032', '***.431-89', '1987-08-08', 'Produção', 'Inspetora de qualidade', '2013-11-25'),
  ('5e249887-1f3d-4b36-8510-be879ddfc4d6', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Cláudio Martins Freitas', '3359db495d3d7c1a4d18ea81815e66f324506dfa75f14aae4512c38488f7c261', '***.160-37', '1982-10-19', 'Logística', 'Motorista', '2010-07-12'),
  ('166f48ff-8944-41fa-8b34-158ce741b94b', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Renata Lopes Teixeira', 'be820fe6be038039aeb7ce49f5f373a02aebdccf349bb18464eefdf6448d77c4', '***.889-18', '1998-05-01', 'Administrativo', 'Recepcionista', '2023-02-06'),
  ('78065163-e65e-4f24-8e92-924ea20d8b8c', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Marcos Vinícius Araújo', '43d77463c786373e8d0f4cb9cac5360e6a1ad5d2cd7bc53f7bdc5deb5f9b6008', '***.618-00', '1996-03-28', 'Produção', 'Operador de torno', '2022-08-15'),
  ('353aa166-c312-47d9-8986-0de1f8e8ca67', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'Luiz Henrique Barros', '86c8ae9dfc494e03bb1a7abf3b4a2331076e8b2ca1ccfa4e649115863e57a647', '***.347-60', '1980-01-15', 'Manutenção', 'Técnico de segurança', '2011-03-07'),
  ('fdea8d51-815a-4030-81ab-ccccd83cbd9d', 'bccc613f-3ffd-4baf-8c33-2d70d1cbb818', 'Adriano José Cunha', '488b64242431dd7400f2426343b268fed4b7e977eb86a90473e3d32979d0373d', '***.450-41', '1986-04-04', 'Frota', 'Motorista carreteiro', '2015-05-05'),
  ('ae3b8646-564e-4d94-8dc4-2b4edc474ade', 'bccc613f-3ffd-4baf-8c33-2d70d1cbb818', 'Simone Ramos Pires', '22415683af1cb5cde3528242ca66663f344689f25fb1f4ab667b3db4a1949e02', '***.179-49', '1992-12-12', 'Administrativo', 'Assistente de tráfego', '2020-03-02'),
  ('1361e42c-728a-4b45-8a15-cc0abbad0214', 'bccc613f-3ffd-4baf-8c33-2d70d1cbb818', 'Gilberto Fonseca Leal', '43766a9bca8fc3a681d52852c42407eec17dfb847875812ab68606bde9a10752', '***.908-17', '1977-07-07', 'Oficina', 'Mecânico diesel', '2008-09-15'),
  ('4031b458-3999-440d-89e0-9a61781c8849', 'bccc613f-3ffd-4baf-8c33-2d70d1cbb818', 'Tatiane Duarte Melo', '088fda566e7514de41abbab1fe2c00babf3136add5e042341bd47a7e1aac8330', '***.637-75', '1994-09-21', 'Frota', 'Motorista', '2018-01-22'),
  ('52f04945-faf9-4928-8b7a-1f9e17bbf0b2', 'bccc613f-3ffd-4baf-8c33-2d70d1cbb818', 'Paulo Roberto Sales', 'ec1cd2bea4b1f6e23c52b719b0c3980c450c88f57bac9a8e03c3c78ccfde14f5', '***.366-25', '1983-02-14', 'Oficina', 'Borracheiro', '2012-06-11'),
  ('6e3cf0d6-8270-4474-8558-e35612a6aca3', 'd0f30f57-c9a9-4f16-8282-598cca634fda', 'Carlos Eduardo Moura', 'ea292cfd847397be1762438100df6bacb4823c4dc4346f41c88579fc67452a30', '***.030-69', '1981-05-19', 'Obra', 'Pedreiro', '2014-03-03'),
  ('f4fe4862-b71e-4f58-84be-a3fffa67291a', 'd0f30f57-c9a9-4f16-8282-598cca634fda', 'Ana Paula Ribeiro', 'd03620faaf84431da0b6cdd148256dab04effba2609d2b9846705aa9128eef36', '***.759-40', '1990-10-02', 'Administrativo', 'Auxiliar administrativa', '2019-07-15'),
  ('d336e3b6-20fb-464c-8a30-f167a5b00176', 'd0f30f57-c9a9-4f16-8282-598cca634fda', 'José Roberto Tavares', '574a201b477746abda453ac9848d04e79fd55ea317547fbde68cbc55599bc7c8', '***.488-06', '1973-08-23', 'Obra', 'Mestre de obras', '2006-01-09'),
  ('360b97ac-bf7f-4812-82f4-a7064b6b7ecd', 'd0f30f57-c9a9-4f16-8282-598cca634fda', 'Débora Cristina Alves', '24553c60544ace5cc4eed75f4fd8af56b66d2a80359baaabf453962608d1d0cb', '***.217-92', '1996-01-11', 'Segurança', 'Técnica de segurança', '2022-05-02'),
  ('4e660a34-1f74-4fac-8f39-8e274df018e2', 'd0f30f57-c9a9-4f16-8282-598cca634fda', 'Francisco das Chagas', 'ea2711878430269764dcae8faaef49dde1fcce89833a9acf5a7b9edeca17873c', '***.946-24', '1978-12-30', 'Obra', 'Carpinteiro', '2010-09-20'),
  ('8844d018-b3d4-41d9-8000-87c115533ce8', 'd0f30f57-c9a9-4f16-8282-598cca634fda', 'Lucas Gabriel Sousa', 'f15c9368b0fc806768b09d9e83da1f77e1454dcbc8df00172ec518b8429071b0', '***.675-46', '1999-06-06', 'Obra', 'Servente', '2023-11-13'),
  ('00c82a60-963a-4a21-84f6-126ce42a5d0f', 'd0f30f57-c9a9-4f16-8282-598cca634fda', 'Marta Regina Lopes', 'b83ac9bc855b188fb4f7875e69e4d31be008ad119e48f2c0a96df0f780b51edb', '***.404-39', '1985-03-27', 'Administrativo', 'Compradora', '2016-02-01'),
  ('9deaa6f4-a854-48f2-8cfe-0ca149d2cda8', 'd0f30f57-c9a9-4f16-8282-598cca634fda', 'Ivan Pereira Nascimento', '8e50ea39a577a999cea7e225d3d7e0c7f403e7ae651b6e1d2057dabfba17b74a', '***.133-99', '1989-09-14', 'Obra', 'Armador', '2013-04-08');

insert into public.eleicoes (id, empresa_id, token, inicio, fim, titulares, suplentes) values
  ('bc352cd6-c3bf-44d2-8c3a-72573c660a6b', '62e61e9f-8fcb-41e2-89ba-87e9ef2da849', 'boa-vista-2026', (((now() at time zone 'America/Sao_Paulo')::date + 0) + time '07:00') at time zone 'America/Sao_Paulo', (((now() at time zone 'America/Sao_Paulo')::date + 1) + time '18:00') at time zone 'America/Sao_Paulo', 2, 2),
  ('baf3fa11-041b-4049-8124-d1693f8bc40e', 'bccc613f-3ffd-4baf-8c33-2d70d1cbb818', 'rio-claro-2026', (((now() at time zone 'America/Sao_Paulo')::date + 3) + time '08:00') at time zone 'America/Sao_Paulo', (((now() at time zone 'America/Sao_Paulo')::date + 4) + time '17:00') at time zone 'America/Sao_Paulo', 1, 1),
  ('f554dd43-a59b-4f2d-8803-860d258ebab1', 'd0f30f57-c9a9-4f16-8282-598cca634fda', 'vale-verde-2026', (((now() at time zone 'America/Sao_Paulo')::date + -6) + time '07:00') at time zone 'America/Sao_Paulo', (((now() at time zone 'America/Sao_Paulo')::date + -4) + time '18:00') at time zone 'America/Sao_Paulo', 1, 1);

insert into public.candidatos (id, eleicao_id, funcionario_id, apelido) values
  ('9380072c-a71a-46fe-8f04-52fa504c5bfd', 'bc352cd6-c3bf-44d2-8c3a-72573c660a6b', '550b2339-d661-4a85-82dc-0772d5e7b741', 'Cacheta'),
  ('3b5b3a98-92df-4907-80ae-b07058e8e23e', 'bc352cd6-c3bf-44d2-8c3a-72573c660a6b', 'e6dbbeb9-9f56-4307-85a7-890f48340a77', 'Cida'),
  ('3f905080-2b19-40f9-8161-b98ca6e1c77e', 'bc352cd6-c3bf-44d2-8c3a-72573c660a6b', 'f89fa10f-568d-49da-8d9d-085e74ecff2d', 'Digão'),
  ('29f2e519-ba69-4945-83b2-5eb4b976ee6b', 'bc352cd6-c3bf-44d2-8c3a-72573c660a6b', 'e02ba009-acb5-4722-809e-cb26d57dffd0', 'Nado'),
  ('6159eeb8-3f1f-488b-845d-7c97c600a3c5', 'baf3fa11-041b-4049-8124-d1693f8bc40e', '1361e42c-728a-4b45-8a15-cc0abbad0214', 'Gil'),
  ('68d7db64-8cc0-46c8-8b17-448d4d30db97', 'baf3fa11-041b-4049-8124-d1693f8bc40e', 'fdea8d51-815a-4030-81ab-ccccd83cbd9d', 'Baiano'),
  ('47fcd6ad-c9ab-4196-81b4-8975d074d1b3', 'f554dd43-a59b-4f2d-8803-860d258ebab1', 'd336e3b6-20fb-464c-8a30-f167a5b00176', 'Zé Roberto'),
  ('f16d75f5-d22b-4997-85d8-b2a10b64cc75', 'f554dd43-a59b-4f2d-8803-860d258ebab1', '360b97ac-bf7f-4812-82f4-a7064b6b7ecd', 'Débora'),
  ('58d65010-0514-4e9d-8517-2d470085397d', 'f554dd43-a59b-4f2d-8803-860d258ebab1', '9deaa6f4-a854-48f2-8cfe-0ca149d2cda8', 'Ivan');

insert into public.participacao (eleicao_id, funcionario_id, dia) values
  ('bc352cd6-c3bf-44d2-8c3a-72573c660a6b', 'e6dbbeb9-9f56-4307-85a7-890f48340a77', (now() at time zone 'America/Sao_Paulo')::date - 0),
  ('bc352cd6-c3bf-44d2-8c3a-72573c660a6b', 'e02ba009-acb5-4722-809e-cb26d57dffd0', (now() at time zone 'America/Sao_Paulo')::date - 0),
  ('bc352cd6-c3bf-44d2-8c3a-72573c660a6b', 'a8ecfb1e-0c69-45af-8bcd-d0858e49207e', (now() at time zone 'America/Sao_Paulo')::date - 0),
  ('bc352cd6-c3bf-44d2-8c3a-72573c660a6b', '7f75f1ec-98cb-4199-8a2e-9250bf5bc1de', (now() at time zone 'America/Sao_Paulo')::date - 0),
  ('bc352cd6-c3bf-44d2-8c3a-72573c660a6b', '5e249887-1f3d-4b36-8510-be879ddfc4d6', (now() at time zone 'America/Sao_Paulo')::date - 0),
  ('bc352cd6-c3bf-44d2-8c3a-72573c660a6b', '353aa166-c312-47d9-8986-0de1f8e8ca67', (now() at time zone 'America/Sao_Paulo')::date - 0);

-- Os votos entram em ordem sorteada, sem relação com a lista de quem votou.
insert into public.votos (eleicao_id, candidato_id)
select 'bc352cd6-c3bf-44d2-8c3a-72573c660a6b', v.candidato from (values
  ('9380072c-a71a-46fe-8f04-52fa504c5bfd'::uuid),
  ('3b5b3a98-92df-4907-80ae-b07058e8e23e'::uuid),
  ('9380072c-a71a-46fe-8f04-52fa504c5bfd'::uuid),
  ('3f905080-2b19-40f9-8161-b98ca6e1c77e'::uuid),
  ('9380072c-a71a-46fe-8f04-52fa504c5bfd'::uuid),
  (null::uuid)
) as v (candidato) order by random();

insert into public.participacao (eleicao_id, funcionario_id, dia) values
  ('f554dd43-a59b-4f2d-8803-860d258ebab1', '6e3cf0d6-8270-4474-8558-e35612a6aca3', (now() at time zone 'America/Sao_Paulo')::date - 5),
  ('f554dd43-a59b-4f2d-8803-860d258ebab1', 'f4fe4862-b71e-4f58-84be-a3fffa67291a', (now() at time zone 'America/Sao_Paulo')::date - 5),
  ('f554dd43-a59b-4f2d-8803-860d258ebab1', 'd336e3b6-20fb-464c-8a30-f167a5b00176', (now() at time zone 'America/Sao_Paulo')::date - 5),
  ('f554dd43-a59b-4f2d-8803-860d258ebab1', '360b97ac-bf7f-4812-82f4-a7064b6b7ecd', (now() at time zone 'America/Sao_Paulo')::date - 5),
  ('f554dd43-a59b-4f2d-8803-860d258ebab1', '4e660a34-1f74-4fac-8f39-8e274df018e2', (now() at time zone 'America/Sao_Paulo')::date - 5),
  ('f554dd43-a59b-4f2d-8803-860d258ebab1', '00c82a60-963a-4a21-84f6-126ce42a5d0f', (now() at time zone 'America/Sao_Paulo')::date - 5),
  ('f554dd43-a59b-4f2d-8803-860d258ebab1', '9deaa6f4-a854-48f2-8cfe-0ca149d2cda8', (now() at time zone 'America/Sao_Paulo')::date - 5);

-- Os votos entram em ordem sorteada, sem relação com a lista de quem votou.
insert into public.votos (eleicao_id, candidato_id)
select 'f554dd43-a59b-4f2d-8803-860d258ebab1', v.candidato from (values
  ('47fcd6ad-c9ab-4196-81b4-8975d074d1b3'::uuid),
  ('f16d75f5-d22b-4997-85d8-b2a10b64cc75'::uuid),
  ('47fcd6ad-c9ab-4196-81b4-8975d074d1b3'::uuid),
  ('f16d75f5-d22b-4997-85d8-b2a10b64cc75'::uuid),
  ('47fcd6ad-c9ab-4196-81b4-8975d074d1b3'::uuid),
  ('58d65010-0514-4e9d-8517-2d470085397d'::uuid),
  (null::uuid)
) as v (candidato) order by random();

set session_replication_role = default;
