-- LE COCO Dashboard - Supabase Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── RESTAURANTES ────────────────────────────────────────────
create table if not exists restaurantes (
  id uuid primary key default uuid_generate_v4(),
  nombre text not null,
  direccion text,
  ciudad text default 'Madrid',
  created_at timestamptz default now()
);

-- ─── EMPLEADOS ───────────────────────────────────────────────
create table if not exists empleados (
  id uuid primary key default uuid_generate_v4(),
  restaurante_id uuid references restaurantes(id),
  nombre text not null,
  apellido text not null,
  email text unique not null,
  avatar_url text,
  rol text check (rol in ('admin', 'empleado')) default 'empleado',
  activo boolean default true,
  puntos_totales integer default 0,
  created_at timestamptz default now()
);

-- ─── PRODUCTOS ───────────────────────────────────────────────
create table if not exists productos (
  id uuid primary key default uuid_generate_v4(),
  restaurante_id uuid references restaurantes(id),
  nombre text not null,
  categoria text,
  precio decimal(10,2),
  puntos_base integer default 1,
  es_premium boolean default false,
  activo boolean default true
);

-- ─── VENTAS ──────────────────────────────────────────────────
create table if not exists ventas (
  id uuid primary key default uuid_generate_v4(),
  restaurante_id uuid references restaurantes(id),
  empleado_id uuid references empleados(id),
  importe decimal(10,2) not null,
  comensales integer default 1,
  puntos_generados integer default 0,
  fecha_hora timestamptz default now(),
  turno text check (turno in ('comida', 'cena')) default 'comida'
);

-- ─── ITEMS DE VENTA ──────────────────────────────────────────
create table if not exists venta_items (
  id uuid primary key default uuid_generate_v4(),
  venta_id uuid references ventas(id),
  producto_id uuid references productos(id),
  cantidad integer default 1,
  precio_unitario decimal(10,2),
  puntos_generados integer default 0
);

-- ─── INCENTIVOS ──────────────────────────────────────────────
create table if not exists incentivos (
  id uuid primary key default uuid_generate_v4(),
  restaurante_id uuid references restaurantes(id),
  titulo text not null,
  descripcion text,
  tipo text check (tipo in ('individual', 'equipo')) default 'individual',
  objetivo_puntos integer,
  recompensa text not null,
  recompensa_puntos integer default 0,
  fecha_inicio date,
  fecha_fin date,
  activo boolean default true,
  created_at timestamptz default now()
);

-- ─── PROGRESO INCENTIVOS ─────────────────────────────────────
create table if not exists incentivo_progreso (
  id uuid primary key default uuid_generate_v4(),
  incentivo_id uuid references incentivos(id),
  empleado_id uuid references empleados(id),
  puntos_acumulados integer default 0,
  completado boolean default false,
  fecha_completado timestamptz,
  unique(incentivo_id, empleado_id)
);

-- ─── PUJAS ───────────────────────────────────────────────────
create table if not exists pujas (
  id uuid primary key default uuid_generate_v4(),
  restaurante_id uuid references restaurantes(id),
  apostador_id uuid references empleados(id),
  favorito_id uuid references empleados(id),
  puntos_apostados integer not null,
  fecha date default current_date,
  resultado text check (resultado in ('pendiente', 'ganado', 'perdido')) default 'pendiente',
  puntos_ganados integer default 0,
  multiplicador decimal(4,2) default 2.0,
  created_at timestamptz default now(),
  unique(apostador_id, fecha)
);

-- ─── OBJETIVOS ───────────────────────────────────────────────
create table if not exists objetivos (
  id uuid primary key default uuid_generate_v4(),
  restaurante_id uuid references restaurantes(id),
  tipo text check (tipo in ('diario', 'mensual')) not null,
  importe_objetivo decimal(10,2) not null,
  fecha date not null,
  created_at timestamptz default now()
);

-- ─── VIEWS ÚTILES ────────────────────────────────────────────

-- Ranking del día
create or replace view ranking_hoy as
select
  e.id,
  e.nombre,
  e.apellido,
  e.avatar_url,
  coalesce(sum(v.puntos_generados), 0) as puntos_hoy,
  coalesce(sum(v.importe), 0) as ventas_hoy,
  coalesce(count(v.id), 0) as num_ventas,
  rank() over (order by coalesce(sum(v.puntos_generados), 0) desc) as posicion
from empleados e
left join ventas v on v.empleado_id = e.id
  and v.fecha_hora::date = current_date
  and v.restaurante_id = e.restaurante_id
where e.activo = true and e.rol = 'empleado'
group by e.id, e.nombre, e.apellido, e.avatar_url;

-- KPIs del día
create or replace view kpis_hoy as
select
  restaurante_id,
  current_date as fecha,
  coalesce(sum(importe), 0) as ventas_totales,
  coalesce(sum(comensales), 0) as comensales_totales,
  case when count(*) > 0 then round(sum(importe) / count(*), 2) else 0 end as ticket_medio,
  count(*) as num_ventas
from ventas
where fecha_hora::date = current_date
group by restaurante_id;

-- RLS Policies (básicas para demo)
alter table restaurantes enable row level security;
alter table empleados enable row level security;
alter table ventas enable row level security;
alter table incentivos enable row level security;
alter table pujas enable row level security;
alter table objetivos enable row level security;

-- Para demo: acceso público de lectura
create policy "public read restaurantes" on restaurantes for select using (true);
create policy "public read empleados" on empleados for select using (true);
create policy "public read ventas" on ventas for select using (true);
create policy "public read incentivos" on incentivos for select using (true);
create policy "public read pujas" on pujas for select using (true);
create policy "public read objetivos" on objetivos for select using (true);
create policy "public insert ventas" on ventas for insert with check (true);
create policy "public insert pujas" on pujas for insert with check (true);
create policy "public update empleados" on empleados for update using (true);
create policy "public update pujas" on pujas for update using (true);
create policy "public insert incentivos" on incentivos for insert with check (true);
create policy "public update incentivos" on incentivos for update using (true);
