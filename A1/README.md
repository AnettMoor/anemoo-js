# Task Manager (Pure JS)

Minimal browser-based task manager built with plain JavaScript (no frameworks/libraries). It supports CRUD (add/list/update/delete), filtering, searching, validation, and user-friendly error messages.

## File structure

- [`index.html`](index.html) — UI (form + list + filter/search controls)
- [`style.css`](style.css) — minimal styling
- [`js/`](js/) — application modules (storage, validation, UI wiring, calendar, etc.)

## How to run

Option A (simplest):

1. Open [`index.html`](index.html) directly in your browser.

Option B (recommended):

1. Serve the folder with any static server (avoids some browser file URL quirks).
2. Open the shown URL.

Example (Python):

```bash
python -m http.server 5173
```

Then open: `http://localhost:5173/`

## Task model

Each task is stored as:

```js
{
  id,            // string
  title,         // string (required)
  description,   // string
  status,        // "todo" | "in-progress" | "done" (required)
  priority,      // "low" | "medium" | "high" (required)
  dueDate,       // ISO date string or null
  tags           // string[]
}
```

## UI / commands

### Add a task

1. Fill in **Title**, **Status**, **Priority** (required).
2. Optionally add **Description**, **Due date (ISO)**, and **Tags**.
3. Click **Add task**.

### Update a task

1. Click **Edit** on a task.
2. The form switches to **Update task** mode.
3. Change fields and click **Update task**.

### Delete a task

- Click **Delete** on a task and confirm.

### Search

- Use the **Search** input to search across title, description, and tags.

### Filter

- Use **Filter status** and **Filter priority**.
- Click **Clear** to reset search + filters.

## Validation rules

Validation happens before saving:

- `title` is required (non-empty string)
- `status` is required and must be one of: `todo`, `in-progress`, `done`
- `priority` is required and must be one of: `low`, `medium`, `high`
- `dueDate` must be empty or a valid ISO date string (e.g. `2026-02-09` or `2026-02-09T12:00:00Z`)
- `tags` must be an array of strings in storage; in the UI it is entered as comma-separated text and normalized to `string[]`

Malformed tasks found in storage are dropped during load.

## Storage approach

- Uses browser `localStorage` under a single key: `task-manager.tasks.v1`.
- **All storage operations** are performed through async functions in [`js/storage.js`](js/storage.js) with `try/catch`.
- Errors are shown in the UI message area (and also logged to the console for debugging).
