-- The init migration already creates due_date on fresh databases. This only
-- adds it back on databases created before due_date was part of init.
ALTER TABLE "tasks" ADD COLUMN IF NOT EXISTS "due_date" DATE;
