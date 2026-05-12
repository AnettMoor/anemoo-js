# JavaScript Course Assignments

| # | Assignment | Folder | Weeks |
|---|------------|--------|-------|
| 1 | [JavaScript Fundamentals](#assignment-1-javascript-fundamentals) | [`A1`](A1) | 1–2 |
| 2 | [TypeScript Migration + Enhancement](#assignment-2-typescript-migration--enhancement) | [`A2`](A2) | 3–4 |
| 4 | [Vue 1](#assignment-4-vue-1) | [`Vue1`](Vue1) | 5–10 |
| 5 | [React 1](#assignment-5-react-1) | [`React1`](React1) | 11+ |
| 6 | [Express.js](#assignment-6-expressjs) | [`express`](express) | 11+ |

---

## Assignment 1: JavaScript Fundamentals

**Objective:** Build a browser-based task management utility.

### Requirements

- No frameworks, pure JS
- CRUD operations for tasks, stored in browser storage (localStorage or IndexedDB)
- Task properties: `id`, `title`, `description`, `status`, `priority`, `dueDate`, `tags[]`
- Commands: add, list, update, delete, filter, search
- Async operations with proper error handling
- Input validation

### Deliverables

- Git repository with commit history showing progression
- README with usage instructions
- Evidence of AI-assisted development (specs, prompts used)

---

## Assignment 2: TypeScript Migration + Enhancement

**Objective:** Migrate A1 to TypeScript and add features.

### Requirements

- Full TypeScript conversion with strict mode
- Custom type definitions for all entities
- Generic utility functions (at least 3)
- New features: recurring tasks, task dependencies, statistics, search, sorting
- Relationships: `Category +-< Task >-+ Priority`

### Deliverables

- TypeScript source with `tsconfig.json`
- AI usage log: what worked, what didn't

---

## Assignment 4: Vue 1

Write a Vue 3 app against the course backend, using ToDo entities.

- JWT and refresh-token based security
- Vue Router and Pinia

---

## Assignment 5: React 1

Write a React / Next.js app against the course backend, using ToDo entities.

- JWT and refresh-token based security
- Use context and reducers as needed — no prop drilling
- Deploy to VPS as a separate Docker container

---

## Assignment 6: Express.js

Reimplement the course API backend in Express.js (ToDo tasks + auth, no Swagger needed).

- Deploy to VPS as a separate Docker container
- Reuse the existing Vue and React clients as frontends — change the base URL and redeploy each in its own Docker container
