-- ============================================================================
-- Mi Argentina · esquema para Supabase (Postgres + Storage)
-- Ejecutar una vez en: Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================================

create extension if not exists pgcrypto;

-- ── Tablas ──────────────────────────────────────────────────────────────────

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  password_hash text not null,
  is_admin boolean not null default false,
  is_active boolean not null default false,
  activated_at timestamptz,
  tokens integer not null default 0 check (tokens >= 0),
  token_debt integer not null default 0 check (token_debt >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists users_email_lower_key on public.users (lower(email));

create table if not exists public.dni (
  user_id uuid primary key references public.users (id) on delete cascade,
  nombre text not null default '',
  apellido text not null default '',
  dni_numero text not null default '',
  domicilio text not null default '',
  nacimiento text not null default '',
  fecha_emision text not null default '',
  sexo text not null default '',
  tramite_numero text not null default '',
  ejemplar text not null default '',
  has_foto boolean not null default false,
  has_firma boolean not null default false,
  foto_base64 text,
  firma_base64 text,
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  pack_id text not null,
  quantity integer not null check (quantity > 0),
  amount numeric(12, 2) not null,
  currency text not null default 'ARS',
  status text not null default 'pending',
  attempt_id text,
  checkout_url text,
  mp_preference_id text,
  mp_payment_id text,
  mp_status text,
  credited_at timestamptz,
  reversed_at timestamptz,
  tokens_credited integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists orders_user_attempt_key
  on public.orders (user_id, attempt_id)
  where attempt_id is not null;

create index if not exists orders_user_created_idx on public.orders (user_id, created_at desc);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

-- RLS activado y sin policies: solo la service_role del servidor Node puede entrar.
-- (La service_role key se saltea RLS; nunca debe exponerse en el navegador.)
alter table public.users enable row level security;
alter table public.dni enable row level security;
alter table public.orders enable row level security;

-- ── Storage: bucket privado para foto y firma del DNI ────────────────────────

insert into storage.buckets (id, name, public)
values ('dni-assets', 'dni-assets', false)
on conflict (id) do nothing;

-- ── Funciones atómicas de tokens ─────────────────────────────────────────────

-- Suma (o resta) tokens resolviendo deuda pendiente:
--   +n: primero baja token_debt y el resto va a tokens.
--   -n: primero descuenta tokens y si no alcanza genera token_debt.
create or replace function public.apply_token_delta(p_user_id uuid, p_delta integer)
returns table (tokens integer, token_debt integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tokens integer;
  v_debt integer;
begin
  select u.tokens, u.token_debt
    into v_tokens, v_debt
  from public.users u
  where u.id = p_user_id
  for update;

  if not found then
    raise exception 'USER_NOT_FOUND';
  end if;

  if p_delta is null or p_delta = 0 then
    null;
  elsif p_delta > 0 then
    if v_debt > 0 then
      if p_delta >= v_debt then
        v_tokens := v_tokens + (p_delta - v_debt);
        v_debt := 0;
      else
        v_debt := v_debt - p_delta;
      end if;
    else
      v_tokens := v_tokens + p_delta;
    end if;
  else
    if v_tokens >= (-p_delta) then
      v_tokens := v_tokens - (-p_delta);
    else
      v_debt := v_debt + ((-p_delta) - v_tokens);
      v_tokens := 0;
    end if;
  end if;

  update public.users
     set tokens = v_tokens,
         token_debt = v_debt,
         updated_at = now()
   where id = p_user_id;

  return query select v_tokens, v_debt;
end;
$$;

-- Activa un token: descuenta 1 token y habilita el DNI por 24 horas.
create or replace function public.activate_token(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  u public.users%rowtype;
begin
  select * into u from public.users where id = p_user_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'not_found', 'error', 'Usuario no encontrado');
  end if;

  if u.is_active then
    if u.activated_at is not null and u.activated_at + interval '24 hours' > now() then
      return jsonb_build_object(
        'ok', true,
        'alreadyActive', true,
        'isActive', true,
        'tokensLeft', u.tokens,
        'activatedAt', u.activated_at,
        'tokenDebt', u.token_debt,
        'message', 'El documento ya está activo.'
      );
    end if;
    -- Activación vencida: se trata como inactiva y se renueva abajo.
    u.is_active := false;
    u.activated_at := null;
  end if;

  if u.token_debt > 0 then
    return jsonb_build_object(
      'ok', false,
      'code', 'debt',
      'error', 'Tenés un ajuste pendiente de tokens. Comprá un pack para regularizarlo antes de activar.'
    );
  end if;

  if u.tokens <= 0 then
    return jsonb_build_object(
      'ok', false,
      'code', 'no_tokens',
      'error', 'No tenés tokens disponibles. Comprá un pack para activar tu documento.'
    );
  end if;

  update public.users
     set tokens = u.tokens - 1,
         is_active = true,
         activated_at = now(),
         updated_at = now()
   where id = p_user_id
   returning * into u;

  return jsonb_build_object(
    'ok', true,
    'isActive', true,
    'tokensLeft', u.tokens,
    'activatedAt', u.activated_at,
    'tokenDebt', u.token_debt,
    'message', 'Token activado. Tu DNI digital estará disponible durante 24 horas.'
  );
end;
$$;

-- Desactiva el DNI cuando se cumplieron las 24 h de la activación indicada.
-- Devuelve {conflict:true} si la activación cambió o todavía no venció.
create or replace function public.deactivate_token(p_user_id uuid, p_activated_at timestamptz)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  u public.users%rowtype;
begin
  select * into u from public.users where id = p_user_id for update;
  if not found then
    return jsonb_build_object('success', false, 'error', 'Usuario no encontrado');
  end if;

  if u.is_active then
    if p_activated_at is null or u.activated_at is distinct from p_activated_at then
      return jsonb_build_object(
        'conflict', true,
        'isActive', true,
        'activatedAt', u.activated_at,
        'tokensLeft', u.tokens,
        'tokenDebt', u.token_debt,
        'error', 'La activación cambió mientras se procesaba el vencimiento.'
      );
    end if;

    if u.activated_at is not null and u.activated_at + interval '24 hours' > now() then
      return jsonb_build_object(
        'conflict', true,
        'isActive', true,
        'activatedAt', u.activated_at,
        'tokensLeft', u.tokens,
        'tokenDebt', u.token_debt,
        'error', 'El token todavía está vigente.'
      );
    end if;

    update public.users
       set is_active = false,
           activated_at = null,
           updated_at = now()
     where id = p_user_id
     returning * into u;
  end if;

  return jsonb_build_object(
    'success', true,
    'isActive', false,
    'activatedAt', null,
    'tokensLeft', u.tokens,
    'tokenDebt', u.token_debt
  );
end;
$$;

-- Acredita una orden pagada una única vez (idempotente por credited_at).
create or replace function public.credit_order(
  p_order_id uuid,
  p_payment_id text,
  p_mp_status text,
  p_status text default 'paid'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.orders%rowtype;
  u public.users%rowtype;
  v_applied integer := 0;
  v_added integer := 0;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'not_found', 'error', 'Orden no encontrada');
  end if;

  if o.credited_at is not null then
    select * into u from public.users where id = o.user_id;
    return jsonb_build_object(
      'ok', true,
      'alreadyProcessed', true,
      'reversed', o.reversed_at is not null,
      'status', o.status,
      'order', to_jsonb(o),
      'user', to_jsonb(u),
      'tokens', u.tokens,
      'tokenDebt', u.token_debt,
      'quantity', o.quantity,
      'tokensAdded', case when o.reversed_at is null then o.tokens_credited else 0 end,
      'appliedToDebt', case when o.reversed_at is null then greatest(0, o.quantity - o.tokens_credited) else 0 end
    );
  end if;

  select * into u from public.users where id = o.user_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'user_not_found', 'error', 'Usuario de la orden no encontrado');
  end if;

  v_applied := least(u.token_debt, o.quantity);
  v_added := o.quantity - v_applied;

  update public.users
     set tokens = u.tokens + v_added,
         token_debt = u.token_debt - v_applied,
         updated_at = now()
   where id = u.id
   returning * into u;

  update public.orders
     set status = coalesce(p_status, 'paid'),
         mp_payment_id = coalesce(p_payment_id, mp_payment_id),
         mp_status = coalesce(p_mp_status, mp_status),
         credited_at = now(),
         tokens_credited = v_added,
         updated_at = now()
   where id = o.id
   returning * into o;

  return jsonb_build_object(
    'ok', true,
    'alreadyProcessed', false,
    'order', to_jsonb(o),
    'user', to_jsonb(u),
    'tokens', u.tokens,
    'tokenDebt', u.token_debt,
    'quantity', o.quantity,
    'tokensAdded', v_added,
    'appliedToDebt', v_applied
  );
end;
$$;

-- Revierte una orden por reembolso o contracargo una única vez (idempotente por reversed_at).
-- Si la orden ya se había acreditado, descuenta la cantidad de tokens; si no alcanza, genera deuda.
create or replace function public.reverse_order(
  p_order_id uuid,
  p_payment_id text,
  p_mp_status text,
  p_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.orders%rowtype;
  u public.users%rowtype;
  v_tokens integer;
  v_debt integer;
  v_was_credited boolean := false;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'not_found', 'error', 'Orden no encontrada');
  end if;

  if o.reversed_at is not null then
    select * into u from public.users where id = o.user_id;
    return jsonb_build_object(
      'ok', true,
      'alreadyProcessed', true,
      'reversed', true,
      'order', to_jsonb(o),
      'user', to_jsonb(u),
      'tokens', u.tokens,
      'tokenDebt', u.token_debt,
      'quantity', o.quantity,
      'tokensAdded', 0,
      'appliedToDebt', 0
    );
  end if;

  select * into u from public.users where id = o.user_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'user_not_found', 'error', 'Usuario de la orden no encontrado');
  end if;

  if o.credited_at is not null then
    v_was_credited := true;
    v_tokens := u.tokens;
    v_debt := u.token_debt;

    if v_tokens >= o.quantity then
      v_tokens := v_tokens - o.quantity;
    else
      v_debt := v_debt + (o.quantity - v_tokens);
      v_tokens := 0;
    end if;

    update public.users
       set tokens = v_tokens,
           token_debt = v_debt,
           updated_at = now()
     where id = u.id
     returning * into u;
  end if;

  update public.orders
     set status = coalesce(p_status, 'refunded'),
         mp_payment_id = coalesce(p_payment_id, mp_payment_id),
         mp_status = coalesce(p_mp_status, mp_status),
         reversed_at = now(),
         updated_at = now()
   where id = o.id
   returning * into o;

  return jsonb_build_object(
    'ok', true,
    'alreadyProcessed', false,
    'reversed', v_was_credited,
    'order', to_jsonb(o),
    'user', to_jsonb(u),
    'tokens', u.tokens,
    'tokenDebt', u.token_debt,
    'quantity', o.quantity,
    'tokensAdded', 0,
    'appliedToDebt', 0
  );
end;
$$;

-- Acceso explícito para la service_role del servidor Node (PostgREST).
grant usage on schema public to service_role;
grant select, insert, update, delete on public.users, public.dni, public.orders to service_role;

-- Las funciones son solo para la service_role del servidor Node.
revoke all on function public.apply_token_delta(uuid, integer) from public;
revoke all on function public.activate_token(uuid) from public;
revoke all on function public.deactivate_token(uuid, timestamptz) from public;
revoke all on function public.credit_order(uuid, text, text, text) from public;
revoke all on function public.reverse_order(uuid, text, text, text) from public;

grant execute on function public.apply_token_delta(uuid, integer) to service_role;
grant execute on function public.activate_token(uuid) to service_role;
grant execute on function public.deactivate_token(uuid, timestamptz) to service_role;
grant execute on function public.credit_order(uuid, text, text, text) to service_role;
grant execute on function public.reverse_order(uuid, text, text, text) to service_role;

-- Refrescar la caché de esquema de PostgREST (Supabase la usa para /rest/v1).
notify pgrst, 'reload schema';
