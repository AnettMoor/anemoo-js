# Express.js 5 Backend – TalTech Akaver Todo API Clone

A full reimplementation of the [TalTech Akaver Todo API](https://taltech.akaver.com) using Express.js 5, TypeScript, and SQLite.

## Tech Stack

- **Runtime:** Node.js 20+
- **Framework:** Express.js 5
- **Language:** TypeScript (ESM modules)
- **Database:** SQLite via sql.js (WASM – no native compilation needed)
- **Auth:** JWT access tokens + opaque refresh tokens, bcrypt password hashing
- **IDs:** UUID v4

## Project Structure

```
express/
├── .env.example              # Environment variable template
├── package.json
├── tsconfig.json
├── README.md
└── src/
    ├── index.ts               # Server startup
    ├── app.ts                 # Express app creation + middleware
    ├── types/
    │   └── index.ts           # Shared TypeScript interfaces
    ├── auth/
    │   ├── jwt.ts             # JWT sign / verify / decode
    │   └── password.ts        # bcrypt hash / compare
    ├── db/
    │   ├── database.ts        # SQLite connection + schema init
    │   ├── schema.sql         # DDL for all tables
    │   └── repositories/
    │       ├── userRepository.ts
    │       ├── refreshTokenRepository.ts
    │       ├── listItemRepository.ts
    │       ├── todoCategoryRepository.ts
    │       ├── todoPriorityRepository.ts
    │       └── todoTaskRepository.ts
    ├── middleware/
    │   ├── auth.ts            # JWT Bearer token guard
    │   ├── validate.ts        # Body + param validation
    │   └── errorHandler.ts    # Global error handler
    └── routes/
        ├── account.ts         # /api/v1/Account/*
        ├── listItems.ts       # /api/v1/ListItems
        ├── todoCategories.ts  # /api/v1/TodoCategories
        ├── todoPriorities.ts  # /api/v1/TodoPriorities
        └── todoTasks.ts       # /api/v1/TodoTasks
```

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create your .env file
cp .env.example .env
# Edit .env and set JWT_SECRET to a random string

# 3. Run in development mode (hot-reload)
npm run dev

# The server starts at http://localhost:3000
# API base URL: http://localhost:3000/api/v1
```

## Build & Run for Production

```bash
npm run build
npm start
```

## API Endpoints

### Account (public – no token required)

| Method | Endpoint                          | Description         |
|--------|-----------------------------------|---------------------|
| POST   | `/api/v1/Account/Register`        | Register a new user |
| POST   | `/api/v1/Account/Login`           | Log in, get tokens  |
| POST   | `/api/v1/Account/RefreshToken`    | Refresh JWT         |
| POST   | `/api/v1/Account/Logout`          | Revoke refresh tok  |

### ListItems (apiKey via query parameter)

| Method | Endpoint                              | Description                          |
|--------|---------------------------------------|--------------------------------------|
| GET    | `/api/v1/ListItems?apiKey=xxx`        | List all (optional `completed` filter)|
| POST   | `/api/v1/ListItems?apiKey=xxx`        | Create item                          |
| GET    | `/api/v1/ListItems/:id?apiKey=xxx`    | Get single item                      |
| PUT    | `/api/v1/ListItems/:id?apiKey=xxx`    | Update item                          |
| DELETE | `/api/v1/ListItems/:id?apiKey=xxx`    | Delete item                          |

### TodoCategories / TodoPriorities / TodoTasks (JWT Bearer auth)

CRUD endpoints at:
- `/api/v1/TodoCategories`
- `/api/v1/TodoPriorities`
- `/api/v1/TodoTasks`

All require `Authorization: Bearer <token>` header.

## Environment Variables

| Variable                    | Default        | Description                   |
|-----------------------------|----------------|-------------------------------|
| `PORT`                      | `3000`         | Server port                   |
| `JWT_SECRET`                | *(required)*   | Secret for signing JWTs       |
| `JWT_EXPIRES_IN`            | `15m`          | Access token lifetime         |
| `REFRESH_TOKEN_EXPIRES_IN_DAYS` | `7`       | Refresh token lifetime (days) |
| `DB_PATH`                   | `./data/app.db`| SQLite database file path     |

## Auth Flow

1. **Register** → `POST /api/v1/Account/Register` with `{ email, password, firstName, lastName }`
2. **Login** → `POST /api/v1/Account/Login` with `{ email, password }` → returns `{ token, refreshToken, firstName, lastName }`
3. **Use token** → Set `Authorization: Bearer <token>` on all protected requests
4. **Refresh** → `POST /api/v1/Account/RefreshToken` with `{ jwt, refreshToken }` → returns new token pair
5. **Logout** → `POST /api/v1/Account/Logout` with `{ refreshToken }` → revokes the refresh token
