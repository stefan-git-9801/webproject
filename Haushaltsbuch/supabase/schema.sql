-- Haushaltsbuch — Supabase-Schema
-- Im Supabase-Dashboard unter "SQL Editor" komplett einfügen und ausführen.

create table accounts (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name              text not null,
  type              text not null check (type in ('girokonto','kreditkarte','tagesgeld','bargeld','sonstiges')),
  starting_balance  numeric(12,2) not null default 0,
  archived          boolean not null default false,
  created_at        timestamptz not null default now()
);

create table categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null,
  type        text not null check (type in ('income','expense')),
  color       text,
  is_default  boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (user_id, name, type)
);

create table budgets (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category_id    uuid not null references categories(id) on delete cascade,
  monthly_limit  numeric(12,2) not null,
  created_at     timestamptz not null default now(),
  unique (category_id)
);

create table recurring_transaction_templates (
  id                       uuid primary key default gen_random_uuid(),
  user_id                  uuid not null default auth.uid() references auth.users(id) on delete cascade,
  account_id               uuid not null references accounts(id) on delete cascade,
  transfer_to_account_id   uuid references accounts(id) on delete cascade,
  category_id              uuid references categories(id) on delete set null,
  type                     text not null check (type in ('income','expense','transfer')),
  amount                   numeric(12,2) not null check (amount > 0),
  note                     text,
  interval_unit            text not null default 'monthly' check (interval_unit in ('monthly')),
  day_of_month             int not null check (day_of_month between 1 and 31),
  start_date               date not null,
  end_date                 date,
  last_generated_date      date,
  active                   boolean not null default true,
  created_at               timestamptz not null default now()
);

create table transactions (
  id                       uuid primary key default gen_random_uuid(),
  user_id                  uuid not null default auth.uid() references auth.users(id) on delete cascade,
  account_id               uuid not null references accounts(id) on delete cascade,
  transfer_to_account_id   uuid references accounts(id) on delete cascade,
  category_id              uuid references categories(id) on delete set null,
  type                     text not null check (type in ('income','expense','transfer')),
  amount                   numeric(12,2) not null check (amount > 0),
  date                     date not null,
  note                     text,
  recurring_template_id    uuid references recurring_transaction_templates(id) on delete set null,
  created_at               timestamptz not null default now()
);

alter table accounts enable row level security;
alter table categories enable row level security;
alter table budgets enable row level security;
alter table recurring_transaction_templates enable row level security;
alter table transactions enable row level security;

create policy "owner full access" on accounts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "owner full access" on categories
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "owner full access" on budgets
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "owner full access" on recurring_transaction_templates
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "owner full access" on transactions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Default-Kategorien für den eigenen (einzigen) Nutzer.
-- WICHTIG: Erst ausführen, NACHDEM du unter Authentication > Users deinen
-- Nutzer angelegt hast. Ersetze 'DEINE-EMAIL@BEISPIEL.DE' durch die E-Mail,
-- mit der du dich in der App anmeldest.
insert into categories (user_id, name, type, is_default)
select u.id, v.name, v.type, true
from auth.users u,
  (values
    ('Lebensmittel', 'expense'),
    ('Wohnen/Miete', 'expense'),
    ('Freizeit', 'expense'),
    ('Transport', 'expense'),
    ('Gesundheit', 'expense'),
    ('Versicherung', 'expense'),
    ('Sonstiges', 'expense'),
    ('Gehalt', 'income'),
    ('Sonstige Einnahmen', 'income')
  ) as v(name, type)
where u.email = 'DEINE-EMAIL@BEISPIEL.DE';
