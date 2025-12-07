-- schema.sql placeholder
-- ============================
-- SCHEMA.SQL  (FULL WORKING)
-- ============================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ========== LEADS TABLE ==========
CREATE TABLE leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  owner_id uuid,
  team_id uuid,
  stage text,
  data jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_leads_owner_stage_createdat ON leads(owner_id, stage, created_at);
CREATE INDEX idx_leads_tenant_createdat ON leads(tenant_id, created_at);

-- ========== APPLICATIONS TABLE ==========
CREATE TABLE applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  lead_id uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  status text,
  data jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_applications_leadid ON applications(lead_id);

-- ========== TASKS TABLE ==========
CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  related_id uuid NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  owner_id uuid,
  type text NOT NULL CHECK (type IN ('call','email','review')),
  title text,
  status text DEFAULT 'open',
  due_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT tasks_due_ge_created CHECK (due_at >= created_at)
);

CREATE INDEX idx_tasks_due_at ON tasks(date_trunc('day', due_at));
CREATE INDEX idx_tasks_tenant_due ON tasks(tenant_id, due_at);

-- ========= REALTIME TRIGGER FOR TASK CREATION =========

CREATE FUNCTION notify_task_created() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM pg_notify('task.created', row_to_json(NEW)::text);
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_task_created
AFTER INSERT ON tasks
FOR EACH ROW
EXECUTE FUNCTION notify_task_created();
