-- 002-frontend-compat.sql
-- Add priorities table and extra task columns needed by Vue/React frontends

CREATE TABLE IF NOT EXISTS priorities (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  priority_name TEXT NOT NULL,
  priority_sort INTEGER NOT NULL DEFAULT 0,
  sync_dt TEXT DEFAULT (datetime('now')),
  tag TEXT DEFAULT ''
);

-- Extra columns on tasks for frontend compatibility
ALTER TABLE tasks ADD COLUMN task_sort INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tasks ADD COLUMN is_archived INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tasks ADD COLUMN todo_priority_id TEXT REFERENCES priorities(id) ON DELETE SET NULL;
