-- ============================================================================
-- Ande Firme: banco de dados (Supabase)
-- Cole este arquivo inteiro em Supabase > SQL Editor > New query > Run.
-- Pode ser executado de novo sem apagar dados.
-- ============================================================================

-- ——— Administradoras: quem pode ver pedidos e editar o catálogo ———
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "admin lê admins" on public.admins;
create policy "admin lê admins" on public.admins for select using (public.is_admin());

-- ——— Estado do catálogo e ajustes da loja (um documento JSON por chave) ———
-- 'catalog'  → modelos editados/criados/removidos e pronta-entrega
-- 'settings' → materiais disponíveis e modelos pausados
create table if not exists public.store_state (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.store_state enable row level security;

drop policy if exists "todos leem o catálogo" on public.store_state;
create policy "todos leem o catálogo" on public.store_state for select using (true);
drop policy if exists "admin grava o catálogo" on public.store_state;
create policy "admin grava o catálogo" on public.store_state for all using (public.is_admin()) with check (public.is_admin());

-- ——— Pedidos ———
create sequence if not exists public.order_number_seq start 1041;

create table if not exists public.orders (
  id text primary key,
  number integer not null unique default nextval('public.order_number_seq'),
  created_at timestamptz not null default now(),
  customer jsonb not null,
  address jsonb not null,
  items jsonb not null,
  subtotal numeric(10, 2) not null,
  shipping numeric(10, 2) not null,
  total numeric(10, 2) not null,
  payment jsonb not null,
  status text not null default 'recebido'
    check (status in ('recebido', 'pago', 'producao', 'finalizado', 'enviado', 'entregue')),
  history jsonb not null default '[]'::jsonb,
  production_due_at timestamptz not null
);
create index if not exists orders_created_at_idx on public.orders (created_at desc);
alter table public.orders enable row level security;

-- Clientes NÃO leem nem alteram pedidos diretamente: criam pelo create_order().
drop policy if exists "admin gerencia pedidos" on public.orders;
create policy "admin gerencia pedidos" on public.orders for all using (public.is_admin()) with check (public.is_admin());

-- Cria o pedido e devolve id/número. Aceita apenas os campos esperados e
-- recusa carrinho vazio ou valores fora do razoável.
create or replace function public.create_order(p jsonb)
returns table (id text, number integer, created_at timestamptz)
language plpgsql security definer set search_path = public
as $$
declare
  v_id text := 'ped_' || substr(md5(random()::text || clock_timestamp()::text), 1, 12);
  v_items jsonb := coalesce(p -> 'items', '[]'::jsonb);
begin
  if jsonb_typeof(v_items) <> 'array' or jsonb_array_length(v_items) = 0 or jsonb_array_length(v_items) > 30 then
    raise exception 'Carrinho inválido';
  end if;
  if coalesce((p ->> 'total')::numeric, 0) <= 0 or (p ->> 'total')::numeric > 50000 then
    raise exception 'Total inválido';
  end if;
  if coalesce(p -> 'customer' ->> 'name', '') = '' or coalesce(p -> 'customer' ->> 'email', '') = '' then
    raise exception 'Dados da cliente incompletos';
  end if;
  return query
  insert into public.orders as o (id, customer, address, items, subtotal, shipping, total, payment, status, history, production_due_at)
  values (
    v_id,
    p -> 'customer',
    p -> 'address',
    v_items,
    (p ->> 'subtotal')::numeric,
    (p ->> 'shipping')::numeric,
    (p ->> 'total')::numeric,
    -- só o método escolhido: o status do pagamento é escrito apenas pelo servidor
    jsonb_build_object(
      'method', case when p -> 'payment' ->> 'method' = 'cartao' then 'cartao' else 'pix' end,
      'installments', least(greatest(coalesce((p -> 'payment' ->> 'installments')::int, 1), 1), 12),
      'demo', false
    ),
    'recebido',
    jsonb_build_array(jsonb_build_object('status', 'recebido', 'at', now())),
    coalesce((p ->> 'productionDueAt')::timestamptz, now() + interval '5 days')
  )
  returning o.id, o.number, o.created_at;
end;
$$;
grant execute on function public.create_order(jsonb) to anon, authenticated;

-- Quantas peças de pronta-entrega já foram vendidas (para o estoque da loja),
-- sem expor os pedidos.
create or replace function public.ready_sold()
returns table (product_id text, size integer, qty integer)
language sql stable security definer set search_path = public
as $$
  select i ->> 'productId', (i ->> 'size')::int, sum((i ->> 'qty')::int)::int
  from public.orders, jsonb_array_elements(items) as i
  where i ->> 'type' = 'pronta-entrega'
  group by 1, 2
$$;
grant execute on function public.ready_sold() to anon, authenticated;

-- Atualização em tempo real do painel
do $$ begin
  alter publication supabase_realtime add table public.orders;
exception when others then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.store_state;
exception when others then null; end $$;

-- ——— Fotos dos produtos (Storage) ———
insert into storage.buckets (id, name, public)
values ('produtos', 'produtos', true)
on conflict (id) do nothing;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'fotos públicas') then
    create policy "fotos públicas" on storage.objects for select using (bucket_id = 'produtos');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'admin envia fotos') then
    create policy "admin envia fotos" on storage.objects for insert with check (bucket_id = 'produtos' and public.is_admin());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'admin apaga fotos') then
    create policy "admin apaga fotos" on storage.objects for delete using (bucket_id = 'produtos' and public.is_admin());
  end if;
end $$;

-- ============================================================================
-- Depois de rodar este arquivo:
-- 1. Authentication > Users > Add user: crie o e-mail e senha da proprietária.
-- 2. Rode a linha abaixo trocando o e-mail para torná-la administradora:
--    insert into public.admins (user_id) select id from auth.users where email = 'proprietaria@exemplo.com';
-- 3. Authentication > Sign In / Providers: desative "Allow new users to sign up".
-- ============================================================================

-- ============================================================================
-- Pagamentos (Mercado Pago)
-- ============================================================================
-- A cliente consulta só o status do pagamento do pedido dela (o id do pedido é
-- aleatório e funciona como comprovante). Não expõe dados pessoais.
create or replace function public.order_payment(p_id text)
returns table (status text, payment_status text, total numeric, method text)
language sql stable security definer set search_path = public
as $$
  select o.status, o.payment ->> 'status', o.total, o.payment ->> 'method'
  from public.orders o where o.id = p_id
$$;
grant execute on function public.order_payment(text) to anon, authenticated;

-- ============================================================================
-- Estoque da pronta-entrega e aviso de pedido novo (05/12/2026)
-- ============================================================================
alter table public.orders add column if not exists stock_applied boolean not null default false;
alter table public.orders add column if not exists notified_at timestamptz;

-- Tira do estoque (catálogo em store_state) as peças prontas de um pedido.
create or replace function public.apply_ready_stock(p_items jsonb)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  v jsonb;
  rdy jsonb;
  it jsonb;
  i int;
  j int;
begin
  select value into v from public.store_state where key = 'catalog' for update;
  if v is null or jsonb_typeof(v -> 'ready') <> 'array' then return; end if;
  rdy := v -> 'ready';
  for it in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    continue when it ->> 'type' <> 'pronta-entrega';
    for i in 0 .. jsonb_array_length(rdy) - 1 loop
      continue when rdy -> i ->> 'id' <> it ->> 'productId' or jsonb_typeof(rdy -> i -> 'stock') <> 'array';
      for j in 0 .. jsonb_array_length(rdy -> i -> 'stock') - 1 loop
        if (rdy -> i -> 'stock' -> j ->> 'size')::int = (it ->> 'size')::int then
          rdy := jsonb_set(rdy, array[i::text, 'stock', j::text, 'qty'],
            to_jsonb(greatest(0, coalesce((rdy -> i -> 'stock' -> j ->> 'qty')::int, 0) - coalesce((it ->> 'qty')::int, 1))));
        end if;
      end loop;
    end loop;
  end loop;
  update public.store_state set value = jsonb_set(v, '{ready}', rdy), updated_at = now() where key = 'catalog';
end;
$$;
revoke execute on function public.apply_ready_stock(jsonb) from public, anon, authenticated;

-- Quando o pagamento é confirmado (o pedido sai de "recebido"), o estoque baixa uma única vez.
create or replace function public.orders_stock_on_paid()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.status <> 'recebido' and not old.stock_applied then
    perform public.apply_ready_stock(new.items);
    new.stock_applied := true;
  end if;
  return new;
end;
$$;
revoke execute on function public.orders_stock_on_paid() from public, anon, authenticated;
drop trigger if exists orders_stock_on_paid on public.orders;
create trigger orders_stock_on_paid before update of status on public.orders
for each row execute function public.orders_stock_on_paid();

-- Peças prontas reservadas: pedidos ainda sem pagamento dos últimos 2 dias.
-- (as pagas já saíram do estoque pelo gatilho acima)
create or replace function public.ready_sold()
returns table (product_id text, size integer, qty integer)
language sql stable security definer set search_path = public
as $$
  select i ->> 'productId', (i ->> 'size')::int, sum((i ->> 'qty')::int)::int
  from public.orders o, jsonb_array_elements(o.items) as i
  where i ->> 'type' = 'pronta-entrega'
    and o.status = 'recebido'
    and not o.stock_applied
    and o.created_at > now() - interval '2 days'
  group by 1, 2
$$;
grant execute on function public.ready_sold() to anon, authenticated;

-- E-mails das administradoras, só para o servidor (aviso de pedido novo).
create or replace function public.admin_emails()
returns table (email text)
language sql stable security definer set search_path = public, auth
as $$ select u.email::text from public.admins a join auth.users u on u.id = a.user_id $$;
revoke execute on function public.admin_emails() from public, anon, authenticated;
grant execute on function public.admin_emails() to service_role;
