-- Permisos de acceso por la API. El proyecto se creó sin "dar acceso automático
-- a tablas nuevas", así que se otorgan a mano. RLS sigue filtrando por usuario.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant select, insert, update, delete on perfiles, documentos to authenticated;
grant select on avisos to authenticated;
