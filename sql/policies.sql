-- policies.sql placeholder
-- ============================
-- POLICIES.SQL  (FULL RLS)
-- ============================

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- SELECT POLICY
CREATE POLICY leads_select_policy
ON leads
FOR SELECT
USING (
   current_setting('jwt.claims.role', true) = 'admin'
   OR owner_id = (current_setting('jwt.claims.sub', true))::uuid
);

-- INSERT POLICY
CREATE POLICY leads_insert_policy
ON leads
FOR INSERT
WITH CHECK (
   current_setting('jwt.claims.role', true) = 'admin'
   OR owner_id = (current_setting('jwt.claims.sub', true))::uuid
);
