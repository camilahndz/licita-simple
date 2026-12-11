-- El usuario no puede escribir su propio telegram_chat_id (si pudiera, haría que el bot
-- le escriba a otra persona). Solo el webhook, con service_role, lo guarda.
revoke insert, update on perfiles from authenticated;
grant insert (user_id, negocio, rubro, comunas) on perfiles to authenticated;
grant update (user_id, negocio, rubro, comunas, telegram_codigo) on perfiles to authenticated;
