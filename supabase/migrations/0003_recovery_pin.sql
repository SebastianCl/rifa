-- Recuperar enlaces con celular + PIN. Pegar en el SQL Editor de Supabase.
-- Seguro con rifas existentes: las columnas nuevas quedan nulas (sin recuperación).

create extension if not exists pgcrypto with schema extensions;

alter table public.raffles
  add column if not exists recovery_pin_salt        text,
  add column if not exists recovery_pin_hash        text,
  add column if not exists recovery_failed_attempts integer not null default 0,
  add column if not exists recovery_locked_until    timestamptz,
  -- Últimos 10 dígitos: "300 000 0000" y "+57 300 000 0000" coinciden.
  add column if not exists phone_digits text
    generated always as (right(regexp_replace(coalesce(organizer_phone, ''), '\D', '', 'g'), 10)) stored;

create index if not exists raffles_phone_digits_idx on public.raffles (phone_digits);

-- Devuelve las rifas de ese celular cuyo PIN coincide. Bloquea 15 min tras 5 fallos.
create or replace function public.recover_raffles(p_phone text, p_pin text)
returns table (slug text, title text, status text, created_at timestamptz)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_digits text := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10);
begin
  if length(v_digits) < 7 then return; end if;

  -- Serializa intentos concurrentes sobre el mismo celular.
  perform 1 from raffles r where r.phone_digits = v_digits for update;

  if exists (select 1 from raffles r where r.phone_digits = v_digits and r.recovery_locked_until > now()) then
    raise exception 'locked';
  end if;

  return query
    select r.slug, r.title, r.status, r.created_at
    from raffles r
    where r.phone_digits = v_digits
      and r.recovery_pin_hash is not null
      and r.recovery_pin_hash = encode(digest(r.recovery_pin_salt || coalesce(p_pin, ''), 'sha256'), 'hex')
    order by r.created_at desc;

  if found then
    update raffles r set recovery_failed_attempts = 0, recovery_locked_until = null where r.phone_digits = v_digits;
  else
    update raffles r
      set recovery_failed_attempts = r.recovery_failed_attempts + 1,
          recovery_locked_until = case when r.recovery_failed_attempts + 1 >= 5 then now() + interval '15 minutes' end
      where r.phone_digits = v_digits;
  end if;
end;
$$;

-- Solo el servidor (service role) la ejecuta.
revoke all on function public.recover_raffles(text, text) from public, anon, authenticated;
