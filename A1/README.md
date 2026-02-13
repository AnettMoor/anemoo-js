# Task Manager (Vanilla JS)

Minimal browser-based task manager built with plain JavaScript (no frameworks/libraries).

It supports CRUD (add/list/update/delete), filtering, searching, validation, and user-friendly error messages. Tasks are persisted in the browser via `localStorage`.

## Features

- Create, edit, and delete tasks
- Status + priority filters
- Search across title, description, tags, and due date
- Due date picker (calendar popover) + manual date input
- Input validation with clear UI messages
- Persistent storage using `localStorage`

## Project structure

- [`index.html`](index.html:1) — UI (form + list + filter/search controls)
- [`style.css`](style.css:1) — styling
- [`js/`](js/:1) — application modules
  - [`js/main.js`](js/main.js:1) — entry point (wires DOM, calendar, task manager)
  - [`js/taskManager.js`](js/taskManager.js:1) — app logic (listeners, CRUD flow, filtering/search)
  - [`js/ui.js`](js/ui.js:1) — DOM helpers + rendering
  - [`js/storage.js`](js/storage.js:1) — async wrapper around `localStorage`
  - [`js/validation.js`](js/validation.js:1) — validation rules
  - [`js/calendar.js`](js/calendar.js:1) — due date calendar popover

## Requirements

- Any modern browser with ES modules support (Chrome/Edge/Firefox/Safari)

## Run locally

### Option A: open the file directly

1. Open [`index.html`](index.html:1) in your browser.

### Option B (recommended): run a local static server

Serving the folder avoids some browser `file://` quirks.

Example (Python):

```bash
python -m http.server 5173
```

Then open: `http://localhost:5173/`

## Usage

### Create a task

1. Fill in **Title**, **Status**, and **Priority** (required).
2. Optionally add **Description**, **Due date**, and **Tags**.
3. Click **Add task**.

### Edit / update a task /

1. Click **Edit** on a task in the list.
2. The form is populated with the task data and the submit button switches to update mode.
3. Change fields and submit to save.

### Delete a task

- Click **Delete** on a task and confirm.

### Search

- Use the **Search** input to search across:
  - title
  - description
  - tags
  - due date

### Filter + clear

- Use **Filter status** and **Filter priority** to narrow down the list.
- Click **Clear** to reset search + filters.

### Due date input

- Preferred format: **DD-MM-YYYY** (example: `09-02-2026`).
- You can also pick a date using the calendar button next to the due date field.
- If you manually type an ISO date string, it is also accepted as a fallback (for example `2026-02-09`).

### Reset the form

- Click **Reset** to clear the form and exit edit mode.

## Task data model

Each task is stored as:

```js
{
  id,            // string
  title,         // string (required)
  description,   // string
  status,        // "todo" | "in-progress" | "done" (required)
  priority,      // "low" | "medium" | "high" (required)
  dueDate,       // string (DD-MM-YYYY) or null
  tags           // string[]
}
```

## Validation rules

Validation happens before saving:

- `title` is required (non-empty string)
- `status` is required and must be one of: `todo`, `in-progress`, `done`
- `priority` is required and must be one of: `low`, `medium`, `high`
- `dueDate` must be empty or a valid date string in **DD-MM-YYYY** format
- `tags` are entered as comma-separated text in the UI and normalized to `string[]`

Malformed tasks found in storage are dropped during load.

## Storage

- Uses browser `localStorage` under a single key: `task-manager.tasks.v1` (see [`js/storage.js`](js/storage.js:1)).
- Storage functions are async wrappers (even though `localStorage` is synchronous) to keep a consistent async API.

To reset the app data, clear the site storage in your browser devtools (or remove the `task-manager.tasks.v1` key).

## Troubleshooting

- If the page looks unstyled or the app does not load, use the static server option so module imports like [`js/main.js`](js/main.js:1) load reliably.
- If tasks do not persist, ensure your browser allows `localStorage` for the page origin.
