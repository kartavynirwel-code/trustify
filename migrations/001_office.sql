-- Run as the private database owner. Never expose this schema via the Data API.
CREATE SCHEMA IF NOT EXISTS trustify;
REVOKE ALL ON SCHEMA trustify FROM PUBLIC;
CREATE TABLE IF NOT EXISTS trustify.owner (
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
 password_hash text, recovery_hash text
);
ALTER TABLE trustify.owner ADD COLUMN IF NOT EXISTS setup_hash text;
INSERT INTO trustify.owner DEFAULT VALUES ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS trustify.devices (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), token text UNIQUE NOT NULL,
 label text NOT NULL, state text NOT NULL CHECK(state IN ('pending','approved','revoked')),
 created timestamptz NOT NULL DEFAULT now(), last_seen timestamptz,
 session_key text, expires timestamptz
);
CREATE TABLE IF NOT EXISTS trustify.events (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, created timestamptz DEFAULT now(),
 device uuid, event text NOT NULL, target text
);
CREATE TABLE IF NOT EXISTS trustify.people (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, phone text UNIQUE NOT NULL CHECK(phone ~ '^\+91[6-9][0-9]{9}$'),
 service boolean DEFAULT false NOT NULL, marketing boolean DEFAULT false NOT NULL,
 evidence text NOT NULL DEFAULT '', changed timestamptz DEFAULT now(), version uuid DEFAULT gen_random_uuid() NOT NULL,
 CHECK (NOT (service OR marketing) OR length(trim(evidence)) >= 3)
);
CREATE TABLE IF NOT EXISTS trustify.stops(phone text PRIMARY KEY, created timestamptz DEFAULT now());
CREATE TABLE IF NOT EXISTS trustify.policies (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), person uuid REFERENCES trustify.people NOT NULL,
 cover text NOT NULL, insurer text NOT NULL, number text NOT NULL, expiry date NOT NULL,
 premium numeric(12,2) NOT NULL CHECK(premium>=0), followup boolean NOT NULL DEFAULT false,
 version uuid NOT NULL DEFAULT gen_random_uuid(), renewed timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS policy_identity ON trustify.policies(lower(insurer),lower(number));
CREATE TABLE IF NOT EXISTS trustify.billing (
 id uuid PRIMARY KEY, policy uuid NOT NULL REFERENCES trustify.policies,
 amount integer NOT NULL CHECK(amount>0), due date NOT NULL, demo boolean NOT NULL,
 created timestamptz NOT NULL DEFAULT now(), expires timestamptz NOT NULL, reference text,
 status text NOT NULL DEFAULT 'Quoted' CHECK(status IN ('Quoted','Pending','Approved','Rejected','Cancelled')),
 reviewed timestamptz, submitted timestamptz, CHECK(status NOT IN ('Pending','Approved') OR reference IS NOT NULL)
);
CREATE UNIQUE INDEX IF NOT EXISTS payment_reference ON trustify.billing(demo,reference) WHERE status IN ('Pending','Approved');
CREATE UNIQUE INDEX IF NOT EXISTS open_bill ON trustify.billing(policy,due,demo) WHERE status IN ('Quoted','Pending','Approved');
CREATE TABLE IF NOT EXISTS trustify.delivery (
 key text PRIMARY KEY, created timestamptz NOT NULL DEFAULT now(), updated timestamptz NOT NULL DEFAULT now(),
 recipient text NOT NULL, template text NOT NULL, status text NOT NULL, provider text UNIQUE, demo boolean NOT NULL,
 payload jsonb, person uuid, policy uuid, due date, phone text
);
CREATE INDEX IF NOT EXISTS delivery_queue ON trustify.delivery(created) WHERE status='Queued';
REVOKE ALL ON ALL TABLES IN SCHEMA trustify FROM PUBLIC;
DO $$ DECLARE role_name text; BEGIN
 FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=role_name) THEN
 EXECUTE format('REVOKE ALL ON SCHEMA trustify FROM %I',role_name);
 EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA trustify FROM %I',role_name);
 END IF;
 END LOOP;
END $$;
