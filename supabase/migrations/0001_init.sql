-- Smartroute: first database schema
-- Run this in Supabase: Dashboard > SQL Editor > New query > paste > Run

create extension if not exists pgcrypto;

-- How much the levy costs. The council can change these rows later.
create table levy_rates (
  plan text primary key check (plan in ('weekly', 'monthly')),
  amount_ngwee integer not null check (amount_ngwee > 0)   -- money stored in ngwee (K1 = 100 ngwee)
);
insert into levy_rates (plan, amount_ngwee) values ('weekly', 14000), ('monthly', 56000);

-- One row per driver
create table drivers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  nrc text not null unique,                 -- National Registration Card number, e.g. 123456/10/1
  phone text not null,                      -- mobile money number, stored as 09XXXXXXXX
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now(),
  verified_at timestamptz
);

-- One row per bus. Each bus gets a secret token that goes inside its QR code.
create table buses (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references drivers(id) on delete cascade,
  plate text not null unique,
  route text not null,
  owner_name text,                          -- if the driver is not the owner
  plan text not null default 'weekly' references levy_rates(plan),
  qr_token text not null unique default encode(gen_random_bytes(12), 'hex'),
  created_at timestamptz not null default now()
);

-- Every payment attempt. Status moves pending -> paid or failed.
create table payments (
  id uuid primary key default gen_random_uuid(),
  bus_id uuid not null references buses(id) on delete cascade,
  plan text not null references levy_rates(plan),
  amount_ngwee integer not null,
  network text not null check (network in ('mtn', 'airtel', 'zamtel')),
  payer_phone text not null,
  period_start date not null,               -- first day the payment covers
  period_end date not null,                 -- last day it covers
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  provider_ref text,                        -- reference from MTN / Airtel / Zamtel
  receipt_no text unique,                   -- e.g. SR-20261217-4821
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index payments_bus_period on payments (bus_id, period_end desc);

-- Lock every table down. Only the server (with the secret service key) can read or write for now.
-- Phase 3 adds driver and council logins with their own rules.
alter table levy_rates enable row level security;
alter table drivers   enable row level security;
alter table buses     enable row level security;
alter table payments  enable row level security;
