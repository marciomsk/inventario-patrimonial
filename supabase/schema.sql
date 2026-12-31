-- ============================================================================
-- SUPABASE SCHEMA FOR INVENTÁRIO PATRIMONIAL (Offline-First)
-- Compatível com o Dexie local e sincronização incremental bidirecional.
-- ============================================================================

-- Habilitar extensão UUID se necessário
create extension if not exists "uuid-ossp";

-- 1. Bens patrimoniais (assets)
create table if not exists public.assets (
  id uuid primary key default uuid_generate_v4(),
  plaqueta text not null,
  plaqueta_key text not null,
  descricao text not null,
  local_original text not null,
  local_codigo text,
  local_nome text,
  room_id uuid,
  id_patrimonio text,
  status_cadastro text not null,
  acao_sapiens text,
  status_conferencia text not null,
  ultima_conferencia text,
  status_geral text,
  alerta_transferencia text,
  source text not null,
  import_batch_id uuid,
  legacy_status text,
  observacao text,
  is_manual_register boolean default false,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_assets_plaqueta_key on public.assets(plaqueta_key);
create index if not exists idx_assets_room_id on public.assets(room_id);
create index if not exists idx_assets_updated_at on public.assets(updated_at);

-- 2. Sessões de inventário (inventory_sessions)
create table if not exists public.inventory_sessions (
  id uuid primary key default uuid_generate_v4(),
  nome text not null,
  status text not null,
  started_at timestamp with time zone not null,
  ended_at timestamp with time zone,
  source text not null,
  legacy_first_read_at timestamp with time zone,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_sessions_status on public.inventory_sessions(status);
create index if not exists idx_sessions_updated_at on public.inventory_sessions(updated_at);

-- 3. Eventos de leitura (inventory_events)
create table if not exists public.inventory_events (
  id uuid primary key default uuid_generate_v4(),
  plaqueta text not null,
  plaqueta_key text not null,
  asset_id uuid references public.assets(id) on delete set null,
  data_hora timestamp with time zone not null,
  local_bipagem text not null,
  room_id uuid,
  resultado text not null,
  acao_sapiens text,
  observacao text,
  inventory_session_id uuid references public.inventory_sessions(id) on delete cascade,
  device_id text not null,
  legacy_event_id text,
  sync_status text default 'sincronizado',
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_events_plaqueta_key on public.inventory_events(plaqueta_key);
create index if not exists idx_events_session_id on public.inventory_events(inventory_session_id);
create index if not exists idx_events_updated_at on public.inventory_events(updated_at);

-- 4. Salas (rooms)
create table if not exists public.rooms (
  id uuid primary key default uuid_generate_v4(),
  key text not null unique,
  codigo text not null,
  nome text not null,
  label text not null,
  aliases jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_rooms_codigo on public.rooms(codigo);
create index if not exists idx_rooms_updated_at on public.rooms(updated_at);

-- 5. Manutenções (maintenances)
create table if not exists public.maintenances (
  id uuid primary key default uuid_generate_v4(),
  asset_id uuid references public.assets(id) on delete set null,
  plaqueta text not null,
  status text not null,
  data_solicitacao text not null,
  numero_documento text,
  descricao_problema text,
  observacao text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_maintenances_plaqueta on public.maintenances(plaqueta);
create index if not exists idx_maintenances_updated_at on public.maintenances(updated_at);

-- 6. Comunicação de Movimentação de Bens - CMB (movement_notices)
create table if not exists public.movement_notices (
  id uuid primary key default uuid_generate_v4(),
  numero_cmb text not null,
  tipo_movimentacao text not null,
  data_emissao text not null,
  plaquetas jsonb,
  sala_origem text,
  sala_destino text,
  responsavel text,
  observacao text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_movement_notices_numero on public.movement_notices(numero_cmb);
create index if not exists idx_movement_notices_updated_at on public.movement_notices(updated_at);

-- 7. Solicitações de Compra (purchase_requests)
create table if not exists public.purchase_requests (
  id uuid primary key default uuid_generate_v4(),
  numero_documento text not null,
  data_solicitacao text not null,
  fornecedor text,
  filial text,
  decisao text,
  itens jsonb,
  observacao text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_purchase_requests_numero on public.purchase_requests(numero_documento);
create index if not exists idx_purchase_requests_updated_at on public.purchase_requests(updated_at);

-- 8. Doações (donations)
create table if not exists public.donations (
  id uuid primary key default uuid_generate_v4(),
  tipo_doacao text not null,
  data_emissao text not null,
  declarantes_nome text,
  itens jsonb,
  observacao text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_donations_updated_at on public.donations(updated_at);

-- 9. Solicitações de Transferência (transfer_requests)
create table if not exists public.transfer_requests (
  id uuid primary key default uuid_generate_v4(),
  asset_id uuid references public.assets(id) on delete set null,
  plaqueta text not null,
  sala_anterior text not null,
  sala_nova text not null,
  status text not null,
  data_hora text not null,
  resolved_at text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_transfer_requests_updated_at on public.transfer_requests(updated_at);

-- 10. Configurações e Metadados do App (app_settings)
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ============================================================================
-- Row Level Security (RLS) opcional (Permitir acesso anônimo/autenticado para MVP)
-- ============================================================================
alter table public.assets enable row level security;
alter table public.inventory_sessions enable row level security;
alter table public.inventory_events enable row level security;
alter table public.rooms enable row level security;
alter table public.maintenances enable row level security;
alter table public.movement_notices enable row level security;
alter table public.purchase_requests enable row level security;
alter table public.donations enable row level security;
alter table public.transfer_requests enable row level security;
alter table public.app_settings enable row level security;

-- Políticas permissivas para o MVP offline-first (ajustar em produção se necessário)
create policy "Allow all operations on assets" on public.assets for all using (true) with check (true);
create policy "Allow all operations on inventory_sessions" on public.inventory_sessions for all using (true) with check (true);
create policy "Allow all operations on inventory_events" on public.inventory_events for all using (true) with check (true);
create policy "Allow all operations on rooms" on public.rooms for all using (true) with check (true);
create policy "Allow all operations on maintenances" on public.maintenances for all using (true) with check (true);
create policy "Allow all operations on movement_notices" on public.movement_notices for all using (true) with check (true);
create policy "Allow all operations on purchase_requests" on public.purchase_requests for all using (true) with check (true);
create policy "Allow all operations on donations" on public.donations for all using (true) with check (true);
create policy "Allow all operations on transfer_requests" on public.transfer_requests for all using (true) with check (true);
create policy "Allow all operations on app_settings" on public.app_settings for all using (true) with check (true);
