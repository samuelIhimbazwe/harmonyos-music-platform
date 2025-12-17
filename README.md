# HarmonyOS Music Platform

Full-stack music management and analytics platform with Postgres backend and React frontend styled with Tailwind CSS.

## Backend Setup (Postgres)

Express API with Postgres persistence for the Advanced Analytics Dashboard. Provides auth, analytics, tracks, releases, collaborators, and notifications endpoints. Auth now uses bcrypt-hashed passwords and JWT access tokens.

### Quick start
- Requires Node 18+ and a Postgres instance (set `DATABASE_URL`, default: `postgres://postgres:1113@localhost:5432/harmonyos`)
- Install deps: `cd backend && npm install`
- Run dev server: `npm run dev` (http://localhost:4000)
- Health: `GET /health`
- Reset demo data: `POST /reset-demo` (re-seeds tables)

Environment variables:
- `DATABASE_URL` Postgres connection string
- `JWT_SECRET` secret for signing tokens (set a strong value)
- `CORS_ORIGIN` allowed origin (e.g., `http://localhost:3000`)
- `ALLOW_DEMO_RESET` set `true` to enable `/reset-demo` (otherwise 403)
- `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` for auth rate limiting

### Auth
- `POST /auth/login` `{ email, password }`
- `POST /auth/signup` `{ email, password, name, role }` role: ARTIST | PRODUCER | LABEL | ADMIN
- `POST /auth/logout` with `Authorization: Bearer <token>`
- `POST /auth/forgot-password` `{ email }` returns a demo reset token
- `POST /auth/reset-password` `{ token, newPassword }`

All other routes require `Authorization: Bearer <token>`.

### Core resources
- `GET/POST/PATCH/DELETE /tracks`
- `GET/POST/PATCH/DELETE /releases`
- `GET/POST/PATCH/DELETE /collaborators`
- `GET/POST /notifications` and `PATCH /notifications/:id/read`
- `GET /analytics` returns the dashboard payload (performance, income, artistMetrics, ratings, webPresence)

### Wiring the frontend
Point `API_BASE_URL` in your React app to `http://localhost:4000`. Replace mock localStorage calls with real requests:
- `GET /analytics` -> populate all tabs
- `GET /tracks`, `/releases`, `/collaborators`, `/notifications` -> lists
- `POST /tracks` -> uploads (frontend still handles file preview, backend stores metadata)
- `POST /auth/login` -> store token and user from response; send token in `Authorization` header

## Frontend Setup (React + Tailwind CSS)

Modern React application with Tailwind CSS for world-class styling.

### Quick start
- Requires Node 18+
- Install deps: `cd frontend && npm install`
- Run dev server: `npm run dev` (http://localhost:3000)
- Build for production: `npm run build`

### Tailwind CSS Features
- Custom color palette (primary blue, secondary purple)
- Custom animations (fade-in, slide-up, pulse-slow)
- Utility classes (`.btn-primary`, `.card`, `.input-field`, `.badge`, etc.)
- Glass morphism effects
- Custom scrollbar styling
- Smooth transitions and hover effects

### Environment Variables
Set `VITE_API_BASE_URL` if backend is not on `http://localhost:4000`:
```bash
VITE_API_BASE_URL=http://localhost:4000 npm run dev
```

## Notes
- Backend data persists in Postgres database
- Auth tokens are JWT-based; restart does not invalidate tokens automatically (set `JWT_SECRET` carefully)
- Frontend uses Tailwind CSS with custom utilities for consistent, polished styling

## Design & Patterns

- Overall style: layered architecture (routes → repositories/services → Postgres).
- Design patterns:
  - **Repository Pattern**: `backend/src/repositories/trackRepository.js` encapsulates all track persistence logic.
  - **Factory Pattern**: `frontend/src/utils/dashboardFactory.js` returns the correct dashboard component per role.
- Detailed architecture and diagrams: see `ARCHITECTURE.md` and `SYSTEM_COMPLETE.md`.

## Testing

- Authentication test flows and detailed steps: `AUTH_TEST_PLAN.md`.
- Additional end-to-end checks (tracks, analytics, realtime, Docker): `SYSTEM_COMPLETE.md`.
- Quick API sanity script: `node test-api.js`.

## Docker

Docker support is provided for local, production-like runs:

- `backend/Dockerfile` – builds the Express API container.
- `frontend/Dockerfile` – builds the React app and serves it via Nginx.
- `docker-compose.yml` – runs Postgres, backend, and frontend together.

Usage:

```bash
docker-compose up --build
```

Services:
- Frontend: http://localhost:3000
- Backend: http://localhost:4000
- Postgres: localhost:5432 (inside compose network as `db`)

## Version Control

- Recommended: Git + GitHub (or GitLab/Bitbucket).
- Typical setup:
  1. `git init`
  2. `git remote add origin <your-repo-url>`
  3. `git add . && git commit -m "Initial HarmonyOS project"`
  4. `git push -u origin main`
- Integrate your IDE (VS Code / Cursor) with Git to manage branches and commits.

