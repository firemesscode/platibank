-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- PROFILES: Public profile data for users (linked to auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  full_name text,
  avatar_url text,
  email text,
  app_pin text, 
  is_business boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ACCOUNTS: Bank accounts holding balances
create table if not exists public.accounts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  account_number text unique not null,
  type text check (type in ('checking', 'savings', 'business')) not null,
  balance decimal(12, 2) default 0.00 not null,
  currency text default 'K' not null,
  -- Banking Details
  bik text default '044525974',
  inn text,
  kpp text,
  bank_name text default 'PLATI BANK (JSC)',
  correspondent_account text default '30101810145250000974',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Ensure currency default is updated for existing tables
alter table public.accounts alter column currency set default 'K';
alter table public.accounts alter column balance set default 0.00;

-- CARDS: Virtual or physical cards linked to accounts
create table if not exists public.cards (
  id uuid default uuid_generate_v4() primary key,
  account_id uuid references public.accounts(id) on delete cascade not null,
  card_number text unique not null,
  cardholder_name text not null,
  expiry_date text not null, 
  cvv text not null,
  status text check (status in ('active', 'frozen', 'blocked')) default 'active',
  design_variant text default 'black',
  payment_system text default 'MIR', 
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Migrations for existing DBs
do $$
begin
    if not exists (select 1 from information_schema.columns where table_name = 'cards' and column_name = 'payment_system') then
        alter table public.cards add column payment_system text default 'MIR';
    end if;
    
    if not exists (select 1 from information_schema.columns where table_name = 'profiles' and column_name = 'app_pin') then
        alter table public.profiles add column app_pin text;
    end if;

    if not exists (select 1 from information_schema.columns where table_name = 'profiles' and column_name = 'is_business') then
        alter table public.profiles add column is_business boolean default false;
    end if;
    
    if not exists (select 1 from information_schema.columns where table_name = 'accounts' and column_name = 'bik') then
        alter table public.accounts add column bik text default '044525974';
        alter table public.accounts add column inn text;
        alter table public.accounts add column kpp text;
        alter table public.accounts add column bank_name text default 'PLATI BANK (JSC)';
        alter table public.accounts add column correspondent_account text default '30101810145250000974';
    end if;
end $$;

-- TRANSACTIONS: Financial movements
create table if not exists public.transactions (
  id uuid default uuid_generate_v4() primary key,
  account_id uuid references public.accounts(id) on delete cascade not null,
  amount decimal(12, 2) not null,
  type text check (type in ('income', 'expense')) not null,
  category text not null,
  description text,
  merchant_name text,
  merchant_logo text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS POLICIES
alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.cards enable row level security;
alter table public.transactions enable row level security;

-- Drop existing policies to prevent errors
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);

drop policy if exists "Authenticated can view profiles" on public.profiles;
create policy "Authenticated can view profiles" on public.profiles for select using (auth.role() = 'authenticated');

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

drop policy if exists "Users can view own accounts" on public.accounts;
create policy "Users can view own accounts" on public.accounts for select using (auth.uid() = user_id);

drop policy if exists "Users can view own cards" on public.cards;
create policy "Users can view own cards" on public.cards for select using (account_id in (select id from public.accounts where user_id = auth.uid()));

drop policy if exists "Users can create own cards" on public.cards;
create policy "Users can create own cards" on public.cards for insert with check (account_id in (select id from public.accounts where user_id = auth.uid()));

drop policy if exists "Users can view own transactions" on public.transactions;
create policy "Users can view own transactions" on public.transactions for select using (account_id in (select id from public.accounts where user_id = auth.uid()));

-- User Handling Function
create or replace function public.handle_new_user()
returns trigger as $$
declare
  is_biz boolean;
  acc_type text;
  gen_inn text;
  gen_kpp text;
begin
  is_biz := (new.raw_user_meta_data->>'is_business')::boolean;
  if is_biz is null then is_biz := false; end if;

  if is_biz then
    acc_type := 'business';
    gen_inn := floor(random() * 9000000000 + 1000000000)::text;
    gen_kpp := floor(random() * 900000000 + 100000000)::text;
  else
    acc_type := 'checking';
    gen_inn := null;
    gen_kpp := null;
  end if;

  insert into public.profiles (id, full_name, email, avatar_url, is_business)
  values (new.id, new.raw_user_meta_data->>'full_name', new.email, new.raw_user_meta_data->>'avatar_url', is_biz);
  
  insert into public.accounts (user_id, account_number, type, balance, currency, inn, kpp)
  values (
    new.id, 
    '40817' || floor(random() * 900000000000000 + 100000000000000)::text, 
    acc_type, 
    0.00, 
    'K',
    gen_inn,
    gen_kpp
  );
  
  return new;
end;
$$ language plpgsql security definer;

-- Trigger
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- STORAGE
insert into storage.buckets (id, name, public)
values ('avatar', 'avatar', true)
on conflict (id) do nothing;

-- Storage Policies (Dropped first to avoid 42710 error)
drop policy if exists "Public Access" on storage.objects;
create policy "Public Access"
on storage.objects for select
using ( bucket_id = 'avatar' );

drop policy if exists "Authenticated Upload" on storage.objects;
create policy "Authenticated Upload"
on storage.objects for insert
with check (
  bucket_id = 'avatar' 
  and auth.role() = 'authenticated'
);

drop policy if exists "Authenticated Update" on storage.objects;
create policy "Authenticated Update"
on storage.objects for update
using ( bucket_id = 'avatar' and auth.uid() = owner );

drop policy if exists "Authenticated Delete" on storage.objects;
create policy "Authenticated Delete"
on storage.objects for delete
using ( bucket_id = 'avatar' and auth.uid() = owner );

-- MONEY TRANSFER LOGIC
create or replace function public.transfer_funds(
  sender_account_id uuid,
  receiver_account_id uuid,
  transfer_amount decimal,
  description text
) returns void as $$
declare
  sender_balance decimal;
  receiver_name text;
  sender_name text;
begin
  select balance into sender_balance from public.accounts where id = sender_account_id for update;
  if sender_balance < transfer_amount then
    raise exception 'Insufficient funds';
  end if;

  select full_name into receiver_name from public.profiles 
  join public.accounts on accounts.user_id = profiles.id 
  where accounts.id = receiver_account_id;

  select full_name into sender_name from public.profiles 
  join public.accounts on accounts.user_id = profiles.id 
  where accounts.id = sender_account_id;

  update public.accounts set balance = balance - transfer_amount where id = sender_account_id;
  update public.accounts set balance = balance + transfer_amount where id = receiver_account_id;

  insert into public.transactions (account_id, amount, type, category, description, merchant_name)
  values (sender_account_id, -transfer_amount, 'expense', 'Перевод', description, receiver_name);

  insert into public.transactions (account_id, amount, type, category, description, merchant_name)
  values (receiver_account_id, transfer_amount, 'income', 'Перевод', description, sender_name);
end;
$$ language plpgsql security definer;

-- SEARCH LOGIC
create or replace function public.search_profiles(search_term text)
returns setof public.profiles as $$
begin
  return query
  select * from public.profiles
  where full_name ilike '%' || search_term || '%'
     or email ilike search_term || '%'
  limit 5;
end;
$$ language plpgsql security definer;