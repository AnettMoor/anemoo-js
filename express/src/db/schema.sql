-- ============================================================
-- TalTech Akaver Todo API – PostgreSQL Schema
-- ============================================================

-- Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         TEXT NOT NULL UNIQUE,
    "passwordHash" TEXT NOT NULL,
    "firstName"   TEXT NOT NULL,
    "lastName"    TEXT NOT NULL,
    "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Refresh tokens (revocable, one-to-many with users)
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token       TEXT NOT NULL UNIQUE,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_userId ON refresh_tokens("userId");
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token  ON refresh_tokens(token);

-- ListItems (scoped by apiKey query parameter, no JWT)
CREATE TABLE IF NOT EXISTS list_items (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "apiKey"    TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    completed   BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_list_items_apiKey ON list_items("apiKey");

-- TodoCategories (scoped by userId via JWT)
CREATE TABLE IF NOT EXISTS todo_categories (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    "categoryName"  TEXT NOT NULL DEFAULT '',
    "categorySort"  INTEGER NOT NULL DEFAULT 0,
    "syncDt"        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    tag             TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_todo_categories_userId ON todo_categories("userId");

-- TodoPriorities (scoped by userId via JWT)
CREATE TABLE IF NOT EXISTS todo_priorities (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    "priorityName"  TEXT NOT NULL DEFAULT '',
    "prioritySort"  INTEGER NOT NULL DEFAULT 0,
    "syncDt"        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    tag             TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_todo_priorities_userId ON todo_priorities("userId");

-- TodoTasks (scoped by userId via JWT)
CREATE TABLE IF NOT EXISTS todo_tasks (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    "taskName"        TEXT NOT NULL DEFAULT '',
    "taskSort"        INTEGER NOT NULL DEFAULT 0,
    "createdDt"       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "dueDt"           TIMESTAMPTZ,
    "isCompleted"     BOOLEAN NOT NULL DEFAULT FALSE,
    "isArchived"      BOOLEAN NOT NULL DEFAULT FALSE,
    "todoCategoryId"  UUID REFERENCES todo_categories(id) ON DELETE SET NULL,
    "todoPriorityId"  UUID REFERENCES todo_priorities(id) ON DELETE SET NULL,
    "syncDt"          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_todo_tasks_userId ON todo_tasks("userId");
