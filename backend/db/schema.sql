-- Local PostgreSQL schema. All tables start empty except the bootstrap staff account.
CREATE TABLE IF NOT EXISTS users(email text PRIMARY KEY,salt text NOT NULL,hash bytea NOT NULL,admin boolean NOT NULL,data jsonb);
CREATE TABLE IF NOT EXISTS sessions(id text PRIMARY KEY,email text REFERENCES users ON DELETE CASCADE,expires bigint NOT NULL);
CREATE TABLE IF NOT EXISTS settings(id int PRIMARY KEY,theme jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS messages(id serial PRIMARY KEY,body jsonb NOT NULL,created timestamptz DEFAULT now());
CREATE TABLE IF NOT EXISTS media(name text PRIMARY KEY,bytes bytea NOT NULL,ready boolean NOT NULL,created timestamptz DEFAULT now());
CREATE TABLE IF NOT EXISTS limits(ip text PRIMARY KEY,hits int,until_at timestamptz);
CREATE TABLE IF NOT EXISTS records(kind text,id uuid,body jsonb,revision integer default 1,updated timestamptz default now(),PRIMARY KEY(kind,id));

-- Multi-store access migration. Existing records remain attached to the Main store.
CREATE TABLE IF NOT EXISTS stores(
  id text PRIMARY KEY, name text NOT NULL, address text NOT NULL DEFAULT '',
  created timestamptz NOT NULL DEFAULT now()
);
INSERT INTO stores(id,name,address) VALUES('main','Main Store','') ON CONFLICT DO NOTHING;
CREATE UNIQUE INDEX IF NOT EXISTS stores_unique_name ON stores(lower(name));
ALTER TABLE users ADD COLUMN IF NOT EXISTS role text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS store_id text REFERENCES stores(id);
ALTER TABLE users ADD COLUMN IF NOT EXISTS name text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
UPDATE users SET role = CASE WHEN admin THEN 'super_admin' ELSE 'client' END WHERE role IS NULL;
UPDATE users SET store_id='main' WHERE store_id IS NULL AND role<>'super_admin';
UPDATE users SET name=COALESCE(data->'profile'->>'name',email) WHERE name IS NULL;
ALTER TABLE users ALTER COLUMN role SET NOT NULL;
ALTER TABLE users ALTER COLUMN name SET NOT NULL;
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS store_id text REFERENCES stores(id);
UPDATE sessions SET store_id = COALESCE(users.store_id,'main') FROM users
  WHERE sessions.email=users.email AND sessions.store_id IS NULL;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS store_id text NOT NULL DEFAULT 'main' REFERENCES stores(id);
ALTER TABLE records ADD COLUMN IF NOT EXISTS store_id text NOT NULL DEFAULT 'main' REFERENCES stores(id);
CREATE INDEX IF NOT EXISTS users_store_idx ON users(store_id,role);
CREATE INDEX IF NOT EXISTS messages_store_idx ON messages(store_id);
CREATE INDEX IF NOT EXISTS records_store_idx ON records(store_id,kind);
CREATE TABLE IF NOT EXISTS password_resets(
  email text PRIMARY KEY REFERENCES users(email) ON DELETE CASCADE,
  requested timestamptz NOT NULL DEFAULT now(),
  token_hash text,
  expires timestamptz
);
-- Guard the role/store relationship even for direct SQL writes.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='users'::regclass AND conname='ecc_role_store_check') THEN
    ALTER TABLE users ADD CONSTRAINT ecc_role_store_check CHECK (
      (role='super_admin' AND admin AND store_id IS NULL) OR
      (role IN ('store_admin','staff') AND admin AND store_id IS NOT NULL) OR
      (role='client' AND NOT admin AND store_id IS NOT NULL)
    );
  END IF;
END $$;

-- Each administrator has independent, persistent read history for each store.
CREATE TABLE IF NOT EXISTS notification_reads (
  email text NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  store_id text NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  notification_id text NOT NULL,
  read_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(email,store_id,notification_id)
);

-- Portal chat between a customer and the staff of that customer's store.
CREATE TABLE IF NOT EXISTS chat_messages (
  id serial PRIMARY KEY,
  email text NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  sender text NOT NULL CHECK (sender IN ('client','staff')),
  staff_name text,
  body text NOT NULL,
  seen boolean NOT NULL DEFAULT false,
  created timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS chat_messages_email_idx ON chat_messages(email,id);

-- The shop owner calls each location a workshop.
UPDATE stores SET name='Main Workshop' WHERE id='main' AND name='Main Store'
  AND NOT EXISTS (SELECT 1 FROM stores WHERE lower(name)='main workshop');

-- Job card for a vehicle at the workshop: check-in, inspection and estimate.
CREATE TABLE IF NOT EXISTS job_cards (
  email text NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  visit_id text NOT NULL,
  body jsonb NOT NULL,
  updated timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(email,visit_id)
);
-- A customer asks for a vehicle that is registered in another account.
CREATE TABLE IF NOT EXISTS vehicle_claims (
  id uuid PRIMARY KEY,
  plate_key text NOT NULL,
  car jsonb NOT NULL,
  from_email text NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  to_email text NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','declined','cancelled')),
  car_id text,
  history jsonb NOT NULL DEFAULT '[]',
  decided_by text,
  created timestamptz NOT NULL DEFAULT now(),
  decided timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS vehicle_claims_open_idx ON vehicle_claims(plate_key,to_email) WHERE status='pending';
CREATE INDEX IF NOT EXISTS vehicle_claims_from_idx ON vehicle_claims(from_email);

-- Full invoices. users.data->'history' keeps a short copy for the portal lists.
CREATE SEQUENCE IF NOT EXISTS invoice_numbers START 1001;
CREATE TABLE IF NOT EXISTS invoices (
  id text PRIMARY KEY,
  store_id text NOT NULL REFERENCES stores(id),
  email text NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  visit_id text NOT NULL,
  body jsonb NOT NULL,
  revision integer NOT NULL DEFAULT 1,
  created timestamptz NOT NULL DEFAULT now(),
  UNIQUE(email,visit_id)
);
CREATE INDEX IF NOT EXISTS invoices_store_idx ON invoices(store_id);
-- Bills made before invoices had lines.
INSERT INTO invoices(id,store_id,email,visit_id,body)
SELECT h->>'id', u.store_id, u.email, COALESCE(h->>'booking',h->>'id'), jsonb_build_object(
  'date',h->>'date','service',h->>'service','note','','warranty','','nextDate','','nextKm','','discount',0,
  'car',COALESCE((SELECT c FROM jsonb_array_elements(u.data->'cars') c WHERE c->>'id'=h->>'car' LIMIT 1),'{}'::jsonb),
  'lines',jsonb_build_array(jsonb_build_object('id','1','type','service','name',h->>'service','qty',1,'price',(h->>'amount')::numeric)),
  'payments',CASE WHEN (h->>'paid')::numeric>0 THEN jsonb_build_array(jsonb_build_object('id','1','amount',(h->>'paid')::numeric,'method','Cash','date',h->>'date')) ELSE '[]'::jsonb END)
FROM users u CROSS JOIN LATERAL jsonb_array_elements(COALESCE(u.data->'history','[]'::jsonb)) h
WHERE NOT u.admin AND h ? 'id' AND h ? 'amount' AND h ? 'paid'
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS job_photos (
  id uuid PRIMARY KEY,
  email text NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  visit_id text NOT NULL,
  bytes bytea NOT NULL,
  created timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS job_photos_visit_idx ON job_photos(email,visit_id);

-- Photos that customers add to their own vehicles. The vehicle keeps the photo id.
CREATE TABLE IF NOT EXISTS car_photos (
  id uuid PRIMARY KEY,
  email text NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  bytes bytea NOT NULL,
  created timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS car_photos_email_idx ON car_photos(email);

-- Salaries are visible to the owner (super admin) only.
CREATE TABLE IF NOT EXISTS salary_rates (
  employee_id uuid NOT NULL,
  month text NOT NULL,
  store_id text NOT NULL REFERENCES stores(id),
  name text NOT NULL,
  amount integer NOT NULL CHECK (amount>=0),
  PRIMARY KEY(employee_id,month)
);
CREATE TABLE IF NOT EXISTS salary_entries (
  id uuid PRIMARY KEY,
  employee_id uuid NOT NULL,
  month text NOT NULL,
  store_id text NOT NULL REFERENCES stores(id),
  name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('paid','advance','bonus','deduction')),
  amount integer NOT NULL CHECK (amount>0),
  date text NOT NULL,
  note text NOT NULL DEFAULT '',
  created timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS salary_entries_store_idx ON salary_entries(store_id,month);
