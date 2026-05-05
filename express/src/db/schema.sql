-- ============================================================
-- TalTech Akaver Todo API – SQLite Schema
-- ============================================================
-- Note: PRAGMA statements are run separately in database.ts

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id          TEXT PRIMARY KEY,
    email       TEXT NOT NULL UNIQUE COLLATE NOCASE,
    passwordHash TEXT NOT NULL,
    firstName   TEXT NOT NULL,
    lastName    TEXT NOT NULL,
    createdAt   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Refresh tokens (revocable, one-to-many with users)
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id          TEXT PRIMARY KEY,
    userId      TEXT NOT NULL,
    token       TEXT NOT NULL UNIQUE,
    expiresAt   TEXT NOT NULL,
    createdAt   TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_userId ON refresh_tokens(userId);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token  ON refresh_tokens(token);

-- ListItems (scoped by apiKey query parameter, no JWT)
CREATE TABLE IF NOT EXISTS list_items (
    id          TEXT PRIMARY KEY,
    apiKey      TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    completed   INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_list_items_apiKey ON list_items(apiKey);

-- TodoCategories (scoped by userId via JWT)
CREATE TABLE IF NOT EXISTS todo_categories (
    id            TEXT PRIMARY KEY,
    userId        TEXT NOT NULL,
    categoryName  TEXT NOT NULL DEFAULT '',
    categorySort  INTEGER NOT NULL DEFAULT 0,
    syncDt        TEXT NOT NULL,
    tag           TEXT NOT NULL DEFAULT '',
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_todo_categories_userId ON todo_categories(userId);

-- TodoPriorities (scoped by userId via JWT)
CREATE TABLE IF NOT EXISTS todo_priorities (
    id            TEXT PRIMARY KEY,
    userId        TEXT NOT NULL,
    priorityName  TEXT NOT NULL DEFAULT '',
    prioritySort  INTEGER NOT NULL DEFAULT 0,
    syncDt        TEXT NOT NULL,
    tag           TEXT NOT NULL DEFAULT '',
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_todo_priorities_userId ON todo_priorities(userId);

-- TodoTasks (scoped by userId via JWT)
CREATE TABLE IF NOT EXISTS todo_tasks (
    id              TEXT PRIMARY KEY,
    userId          TEXT NOT NULL,
    taskName        TEXT NOT NULL DEFAULT '',
    taskSort        INTEGER NOT NULL DEFAULT 0,
    createdDt       TEXT NOT NULL,
    dueDt           TEXT,
    isCompleted     INTEGER NOT NULL DEFAULT 0,
    isArchived      INTEGER NOT NULL DEFAULT 0,
    todoCategoryId  TEXT,
    todoPriorityId  TEXT,
    syncDt          TEXT NOT NULL,
    FOREIGN KEY (userId)          REFERENCES users(id)            ON DELETE CASCADE,
    FOREIGN KEY (todoCategoryId)  REFERENCES todo_categories(id)  ON DELETE SET NULL,
    FOREIGN KEY (todoPriorityId)  REFERENCES todo_priorities(id)  ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_todo_tasks_userId ON todo_tasks(userId);
