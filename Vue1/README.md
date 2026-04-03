# Vue1 – Todo App (Vue 3 + Pinia + JWT)

A production-ready Vue 3 single-page application that connects to the TalTech backend at **taltech.akaver.com**.

> **Public URL:** https://taltech.akaver.com *(backend API)*  
> **Frontend (Docker):** Deploy with the instructions below.

---

## Features

- **JWT authentication** – login, register, silent token refresh, logout
- **Pinia stores** – `auth` and `tasks` with full CRUD
- **Vue Router** – protected routes, guest-only routes, redirect after login
- **Service layer** – all API calls in `src/services/api.ts`, never in components
- **Toast notifications** – replaces `alert()` everywhere
- **Confirm dialogs** – replaces `confirm()` everywhere
- **Dashboard home** – task stats, progress bar, quick navigation
- **Responsive** – mobile hamburger nav, responsive grids
- **Docker** – multi-stage build (Node → nginx), SPA routing handled

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Vue 3 (Composition API + `<script setup>`) |
| State | Pinia |
| Routing | Vue Router 4 |
| HTTP | Native `fetch` with JWT interceptor |
| Build | Vite 5 |
| Language | TypeScript |
| Styling | Scoped CSS + global CSS variables |
| Container | Docker (nginx:alpine) |

---

## Project Structure

```
Vue1/
├── src/
│   ├── assets/css/       # Global + per-view CSS
│   ├── components/       # AppToast.vue, ConfirmDialog.vue
│   ├── router/           # index.ts – route definitions + guards
│   ├── services/         # api.ts – all fetch calls
│   ├── stores/           # auth.ts, tasks.ts (Pinia)
│   ├── types/            # auth.ts, todo.ts
│   ├── views/            # LoginView, RegisterView, HomeView, TasksView, CategoriesView, PrioritiesView
│   ├── App.vue           # Root component with nav + toast/dialog providers
│   └── main.ts           # App bootstrap (restores session before mounting router)
├── .env.example          # Required environment variables
├── Dockerfile            # Multi-stage production build
├── docker-compose.yml    # Docker Compose with build args
├── nginx.conf            # SPA routing + API proxy
└── vite.config.ts        # Dev proxy + env var support
```

---

## Local Development

### Prerequisites

- Node.js 20+
- npm 9+

### Setup

```bash
# 1. Install dependencies
cd Vue1
npm install

# 2. Create local env file
cp .env.example .env.local
# Edit .env.local if needed (default points to taltech.akaver.com)

# 3. Start dev server (proxies /api → taltech.akaver.com)
npm run dev
```

The app will be available at **http://localhost:5173**.

---

## Production Build

```bash
npm run build
# Output in dist/
```

To preview the production build locally:

```bash
npm run preview
```

---

## Docker Deployment

### Build and run

```bash
# Build with default API URL (taltech.akaver.com)
docker compose up --build -d

# Build with a custom API URL
VITE_API_BASE_URL=https://your-backend.example.com docker compose up --build -d
```

### Manual Docker build

```bash
docker build \
  --build-arg VITE_API_BASE_URL=https://taltech.akaver.com \
  -t vue1-todo .

docker run -p 80:80 vue1-todo
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `https://taltech.akaver.com` | Backend API base URL (no trailing slash) |

Copy `.env.example` to `.env.local` for local development.

---

## API Endpoints Used

| Feature | Method | Path |
|---|---|---|
| Login | POST | `/api/v1/Account/Login` |
| Register | POST | `/api/v1/Account/Register` |
| Refresh token | POST | `/api/v1/Account/RefreshToken` |
| List tasks | GET | `/api/v1/TodoTasks` |
| Create task | POST | `/api/v1/TodoTasks` |
| Update task | PUT | `/api/v1/TodoTasks/{id}` |
| Delete task | DELETE | `/api/v1/TodoTasks/{id}` |
| List categories | GET | `/api/v1/TodoCategories` |
| Create category | POST | `/api/v1/TodoCategories` |
| Update category | PUT | `/api/v1/TodoCategories/{id}` |
| Delete category | DELETE | `/api/v1/TodoCategories/{id}` |
| List priorities | GET | `/api/v1/TodoPriorities` |
| Create priority | POST | `/api/v1/TodoPriorities` |
| Update priority | PUT | `/api/v1/TodoPriorities/{id}` |
| Delete priority | DELETE | `/api/v1/TodoPriorities/{id}` |

---

## Issues Found & Fixed

See [`plans/issues-and-changes.md`](plans/issues-and-changes.md) for the full audit report.

---

## License

MIT
