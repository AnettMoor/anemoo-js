# React1 - Todo App (React/Next.js Version)

A Todo application built with Next.js, implementing JWT and refresh token based security against the TalTech backend API.

## Features

- **Authentication**: JWT-based login/registration with refresh token support
- **Task Management**: Create, read, update, delete todo tasks
- **Categories**: Organize tasks by categories
- **Priorities**: Set task priorities
- **Search & Filter**: Filter tasks by keyword, category, or tag

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **State Management**: React Context API
- **Styling**: CSS (matching Vue1 design)
- **API**: REST API with JWT authentication

## API Endpoints

The app connects to: `https://taltech.akaver.com`

### Authentication
- `POST /api/v1/Account/Login` - User login
- `POST /api/v1/Account/Register` - User registration
- `POST /api/v1/Account/RefreshToken` - Token refresh

### Todo Tasks
- `GET /api/v1/TodoTasks` - List all tasks
- `POST /api/v1/TodoTasks` - Create task
- `GET /api/v1/TodoTasks/{id}` - Get task
- `PUT /api/v1/TodoTasks/{id}` - Update task
- `DELETE /api/v1/TodoTasks/{id}` - Delete task

### Categories
- `GET /api/v1/TodoCategories` - List all categories
- `POST /api/v1/TodoCategories` - Create category
- `PUT /api/v1/TodoCategories/{id}` - Update category
- `DELETE /api/v1/TodoCategories/{id}` - Delete category

### Priorities
- `GET /api/v1/TodoPriorities` - List all priorities
- `POST /api/v1/TodoPriorities` - Create priority
- `PUT /api/v1/TodoPriorities/{id}` - Update priority
- `DELETE /api/v1/TodoPriorities/{id}` - Delete priority

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
cd React1
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Build

```bash
npm run build
```

### Production

```bash
npm start
```

## Docker Deployment

### Build the Docker image

```bash
docker build -t react-todo-app .
```

### Run the container

```bash
docker run -p 3000:80 react-todo-app
```

Or use docker-compose:

```bash
docker-compose up -d
```

## Project Structure

```
React1/
├── src/
│   ├── app/              # Next.js App Router pages
│   │   ├── layout.tsx    # Root layout with providers
│   │   ├── page.tsx      # Home page
│   │   ├── login/        # Login page
│   │   ├── register/    # Register page
│   │   ├── tasks/       # Tasks page
│   │   ├── categories/  # Categories page
│   │   └── priorities/  # Priorities page
│   ├── context/          # React Context providers
│   │   ├── AuthContext.tsx
│   │   └── TaskContext.tsx
│   ├── services/         # API services
│   │   └── api.ts
│   └── types/            # TypeScript types
│       ├── auth.ts
│       └── todo.ts
├── Dockerfile
├── nginx.conf
├── package.json
├── tsconfig.json
└── next.config.js
```

## Security Features

- JWT token stored in localStorage
- Automatic token refresh on 401 responses
- Session restoration on page reload
- Protected routes via middleware
- User-friendly error messages

## Public URL

**[TO BE ADDED AFTER DEPLOYMENT]**

## License

MIT
