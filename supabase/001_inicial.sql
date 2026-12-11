-- Licita Simple: tablas iniciales. Pegar completo en Supabase → SQL Editor → Run.

create table perfiles (
  user_id uuid primary key references auth.users on delete cascade,
  negocio text not null default 'Mi ferretería',
  rubro text not null default 'ferreteria',
  comunas text[] not null default '{}',
  telegram_chat_id bigint,
  telegram_codigo text unique,
  creado timestamptz not null default now()
);
create table documentos (
  user_id uuid references auth.users on delete cascade,
  doc_id text not null,            -- mismos id de data/documentos_demo.json (vigencia, tgr, f30, ...)
  vence date,                      -- null = falta la fecha
  actualizado timestamptz not null default now(),
  primary key (user_id, doc_id)
);
create table avisos (
  id bigserial primary key,
  user_id uuid references auth.users on delete cascade,
  clave text not null,             -- código de compra o "doc_id"
  tipo text not null check (tipo in ('nueva','cierre','doc_30','doc_vencido')),
  enviado timestamptz not null default now(),
  unique (user_id, clave, tipo)
);
create table corridas (
  id bigserial primary key,
  inicio timestamptz not null default now(),
  fin timestamptz,
  origen text not null,            -- 'github' | 'manual'
  revisadas int, pendientes int, avisos_enviados int,
  error text
);
alter table perfiles enable row level security;
alter table documentos enable row level security;
alter table avisos enable row level security;
alter table corridas enable row level security;
create policy "perfil propio" on perfiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "documentos propios" on documentos for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "avisos propios" on avisos for select using (auth.uid() = user_id);
-- corridas: sin política pública; solo el servidor con service_role escribe y lee.
