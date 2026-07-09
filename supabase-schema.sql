-- GÓC NGỌT SâmOS — schema sync. Chạy 1 lần trong Supabase: SQL Editor → New query → paste → Run.
create table if not exists samos_records (
  store text not null,
  id text not null,
  data jsonb,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (store, id)
);

create index if not exists samos_records_updated_at on samos_records (updated_at);

alter table samos_records enable row level security;

-- GĐ1: bảo vệ bằng anon key (key chỉ nằm trên thiết bị của tiệm, không đưa vào GitHub).
-- GĐ2 nâng cấp: Supabase Auth đăng nhập email per nhân viên + policy theo user.
create policy "samos anon read"  on samos_records for select to anon using (true);
create policy "samos anon write" on samos_records for insert to anon with check (true);
create policy "samos anon update" on samos_records for update to anon using (true) with check (true);
