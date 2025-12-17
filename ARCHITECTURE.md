# HarmonyOS Architecture & Design (Summary)

## 1. High-Level Architecture

- **Frontend**: React + Vite + Tailwind CSS (role-based dashboards, analytics UI).
- **Backend**: Node.js + Express REST API, Socket.IO for realtime events.
- **Database**: PostgreSQL with seeded demo data.
- **Auth**: JWT (access tokens) + bcrypt-hashed passwords.

## 2. Activity Diagram (User Uploads Track & Views Analytics)

1. User logs in → receives JWT.
2. User navigates to “Tracks” → uploads audio + metadata.
3. Frontend calls `POST /tracks` with JWT.
4. Backend validates role (Artist), saves track to Postgres via TrackRepository.
5. Socket.IO emits `track:created` event to dashboards.
6. Analytics dashboard (`GET /analytics`) recalculates metrics based on tracks table.

## 3. Sequence Diagram (Login Flow)

- **Actor**: User → Frontend → Backend `/auth/login` → Postgres
- Steps:
  1. User submits email/password.
  2. Frontend sends `POST /auth/login`.
  3. Backend:
     - Looks up user by email.
     - Compares password with bcrypt hash.
     - Signs JWT access token (userId, role).
  4. Backend returns `{ user, token }`.
  5. Frontend stores token + user in `localStorage` and loads role dashboard.

## 4. Data Flow Diagram (Analytics)

- **Sources**: `tracks`, `releases`, `notifications`, `meta` tables in Postgres.
- **Process**:
  - `GET /analytics` queries tracks + meta tables.
  - Aggregates:
    - Total streams, revenue.
    - Platform breakdown.
    - Ratings + webPresence from `meta`.
  - Returns a single JSON payload: `{ performance, income, artistMetrics, ratings, webPresence }`.
- **Sink**: React `AdvancedAnalyticsDashboard` consumes this payload and renders charts/cards.

## 5. Design Pattern Used

- **Repository Pattern**:
  - Implemented in `backend/src/repositories/trackRepository.js`.
  - Encapsulates all DB access for tracks (list, create, update, delete).
  - `tracks` route uses `TrackRepository` instead of raw SQL.

- **Factory Pattern (Frontend)**:
  - Implemented in `frontend/src/utils/dashboardFactory.js`.
  - `createDashboardForRole(role, props)` returns the correct dashboard component (Artist, Label, Producer, Admin).
  - Used by `App.jsx` to render the right dashboard for each role.

## 6. Testing Plan (Summary)

- Detailed auth test cases in `AUTH_TEST_PLAN.md`.
- Additional system test cases (tracks, releases, analytics, realtime, Docker) described in `SYSTEM_COMPLETE.md`.
- API test scripts:
  - `test-api.js` – exercises core auth and health endpoints.
  - `test-dashboard-realtime.js` – tests realtime dashboard events.
  - `test-socket-auth.js` – tests Socket.IO auth.

## 7. Version Control & Workflow

- Recommended VCS: **Git + GitHub**.
- Suggested workflow:
  1. `git init` in project root.
  2. Create GitHub repo and add as `origin`.
  3. Commit in small, logical units (feature branches per module).
  4. Use GitHub Issues / Projects or Jira for task tracking.


