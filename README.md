# TaskForge — Enterprise MEAN Stack Project Management

A production-grade, full-stack application covering every layer of the MEAN stack — from MongoDB schema design to Angular SSR deployment.

## Tech Stack

| Layer     | Technology                | Purpose                            |
|-----------|---------------------------|------------------------------------|
| Database  | MongoDB 7 + Mongoose 8    | Document store, schema validation  |
| Backend   | Node.js 20 + Express 4    | REST API, WebSocket server         |
| Frontend  | Angular 18 (standalone)   | SPA, SSR, Signals, reactive forms  |
| Auth      | JWT + bcrypt + Redis       | Stateless auth, token revocation   |
| Real-time | Socket.io + Redis adapter | Multi-instance WebSocket           |
| Files     | Multer + AWS S3           | Task attachment uploads            |
| Testing   | Jest + Supertest          | Unit & integration tests           |
| DevOps    | Docker + GitHub Actions   | Containerization, CI/CD            |

---

## Getting Started (First-Time Setup)

Follow these steps in order the first time you clone this repo.

### Step 1 — Install system prerequisites

You need **Node.js 20+**, **MongoDB**, and **Redis** on your machine.

#### macOS (Homebrew — recommended)

```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js 20+
brew install node@20

# Install MongoDB Community Edition
brew tap mongodb/brew
brew install mongodb-community

# Install Redis
brew install redis
```

#### Ubuntu / Debian (Linux)

```bash
# Node.js 20 (via NodeSource)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# MongoDB 7
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update && sudo apt-get install -y mongodb-org

# Redis 7
sudo apt-get install -y redis-server
```

#### Windows

Install via [Windows Subsystem for Linux (WSL2)](https://learn.microsoft.com/en-us/windows/wsl/install) and then follow the Ubuntu steps above.
Or use the official installers:
- Node.js: https://nodejs.org/en/download
- MongoDB: https://www.mongodb.com/try/download/community
- Redis: https://github.com/microsoftarchive/redis/releases *(or use Docker — see below)*

---

### Step 2 — Start MongoDB and Redis

> **Important:** MongoDB and Redis must be running before you start the API.

#### macOS

```bash
# Start MongoDB (runs as a background service, auto-restarts on login)
brew services start mongodb-community

# Start Redis (runs as a background service, auto-restarts on login)
brew services start redis

# Verify both are up
brew services list | grep -E "mongodb|redis"
```

You should see both services showing **started**.

#### Ubuntu / Linux

```bash
# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod   # auto-start on boot

# Start Redis
sudo systemctl start redis-server
sudo systemctl enable redis-server   # auto-start on boot

# Verify
sudo systemctl status mongod
sudo systemctl status redis-server
```

#### Quick connectivity check

```bash
# MongoDB — should print: { ok: 1 }
mongosh --eval "db.runCommand({ ping: 1 })" --quiet

# Redis — should print: PONG
redis-cli ping
```

If both respond, your services are ready. ✅

---

### Step 3 — Clone the repo and install dependencies

```bash
git clone <your-repo-url> taskforge
cd taskforge

# Install all packages (npm workspaces — installs both api and web at once)
npm install
```

> **Note:** npm workspaces hoist all packages to the root `node_modules/`. You do **not** need to `cd` into each app and run `npm install` separately.

---

### Step 4 — Create the environment file

```bash
cp apps/api/.env.example apps/api/.env
```

Open `apps/api/.env` and it will look like this — no changes needed for local dev:

```env
NODE_ENV=development
PORT=3000

# MongoDB — no username/password needed for local dev
MONGODB_URI=mongodb://localhost:27017/taskforge

# Redis — default local port
REDIS_URL=redis://localhost:6379

# JWT secrets — must be 32+ characters (these dev values are fine locally)
JWT_SECRET=taskforge-dev-jwt-secret-key-32chars
REFRESH_SECRET=taskforge-dev-refresh-secret-32chars

# Angular dev server origin (CORS)
ALLOWED_ORIGIN=http://localhost:4200

# AWS S3 — optional, only needed for file upload feature
AWS_REGION=us-east-1
S3_BUCKET=
```

> **About the database:** MongoDB creates the `taskforge` database automatically the first time your app writes to it. You do **not** need to create it manually.

> **About secrets:** The `JWT_SECRET` and `REFRESH_SECRET` values in `.env.example` are safe for local development. For production, replace them with long random strings (32+ characters).

---

### Step 5 — Run the app

Open **two separate terminal tabs/windows**:

**Terminal 1 — API server** (http://localhost:3000)
```bash
cd apps/api
npm run dev
```

You should see:
```
✅ MongoDB connected
✅ Redis connected
🚀 TaskForge API running on http://localhost:3000
```

**Terminal 2 — Angular frontend** (http://localhost:4200)
```bash
cd apps/web
npm start
```

Open your browser at **http://localhost:4200** — you'll see the login page.

---

### Step 6 — Verify the API is working (optional smoke test)

```bash
# Health check
curl http://localhost:3000/api/health
# → {"status":"ok","ts":"..."}

# Register your first user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"password123","name":"Your Name"}'
# → {"user":{...},"accessToken":"eyJ..."}
```

---

## Troubleshooting

### MongoDB won't start

```bash
# macOS — check logs
cat /opt/homebrew/var/log/mongodb/mongo.log | tail -20

# Linux — check status
sudo journalctl -u mongod --no-pager | tail -20

# Common fix: the data directory may need correct permissions (macOS)
sudo chown -R $(whoami) /opt/homebrew/var/mongodb
brew services restart mongodb-community
```

### Redis won't start

```bash
# macOS — check logs
cat /opt/homebrew/var/log/redis.log | tail -20

# Linux — check status
sudo journalctl -u redis-server --no-pager | tail -20

# Quick manual start (foreground, for debugging)
redis-server
```

### Port already in use

```bash
# Kill whatever is using port 3000 (API)
kill $(lsof -ti:3000)

# Kill whatever is using port 4200 (Angular)
kill $(lsof -ti:4200)
```

### After reboot — services stopped

MongoDB and Redis are set to auto-start, but if they stop:

```bash
# macOS
brew services start mongodb-community
brew services start redis

# Linux
sudo systemctl start mongod
sudo systemctl start redis-server
```

---

## Docker Alternative (no local MongoDB/Redis needed)

If you prefer not to install MongoDB and Redis locally, Docker Compose spins up everything — including the database and cache — in isolated containers.

```bash
# 1. Install Docker Desktop: https://www.docker.com/products/docker-desktop/

# 2. Clone and enter the repo
git clone <your-repo-url> taskforge && cd taskforge

# 3. Start everything (api + web + mongo + redis)
docker-compose up --build
```

| Service | URL |
|---------|-----|
| Angular app | http://localhost:4000 |
| Express API | http://localhost:3000 |
| MongoDB | mongodb://localhost:27017 (internal) |
| Redis | redis://localhost:6379 (internal) |

To stop:
```bash
docker-compose down          # stop containers
docker-compose down -v       # stop + delete all data volumes
```

---

## Project Structure

```
taskforge/
├── apps/
│   ├── api/                       # Express backend
│   │   ├── src/
│   │   │   ├── config/            # DB connection, Redis client, Zod env validation
│   │   │   ├── models/            # Mongoose models (User, Project, Task, Comment)
│   │   │   ├── modules/
│   │   │   │   ├── auth/          # JWT + httpOnly refresh cookie rotation
│   │   │   │   ├── projects/      # Project CRUD + member management
│   │   │   │   ├── tasks/         # Task CRUD + S3 file uploads
│   │   │   │   ├── analytics/     # Aggregation pipelines (facet, lookup, group)
│   │   │   │   └── notifications/ # SSE push notification stream
│   │   │   ├── middleware/        # authenticate, authorize (RBAC), validate, errorHandler
│   │   │   └── shared/            # custom error classes, asyncHandler wrapper
│   │   ├── .env.example           # copy to .env for local dev
│   │   └── Dockerfile
│   └── web/                       # Angular 18 frontend
│       └── src/app/
│           ├── core/              # Guards, interceptors, singleton services
│           ├── features/          # Lazy-loaded pages
│           │   ├── auth/          # Login + Register
│           │   ├── dashboard/     # Stats overview
│           │   ├── projects/      # Project list + Kanban board (CDK DragDrop)
│           │   └── tasks/         # My tasks with search + filter
│           ├── shared/            # Shell layout, 404 page
│           └── store/             # Signal-based state (TasksStore, ProjectsStore)
├── docker-compose.yml
├── .github/workflows/ci.yml
└── README.md
```

---

## Architecture Highlights

### Backend
- **Repository pattern** — services never call Mongoose directly; swap the DB without touching business logic
- **RBAC** — role hierarchy (`admin > manager > member > viewer`), enforced at route level
- **JWT rotation** — 15-min access tokens stored in memory; 7-day refresh tokens in httpOnly cookies (XSS-safe)
- **Redis revocation** — logout instantly invalidates the refresh token; token-reuse detection prevents replay attacks
- **Keyset pagination** — `_id > lastId` cursor is O(log n); `skip()` is O(n) at page 100+
- **Partial indexes** — the open-tasks index excludes `done` tasks → smaller index, faster active-task queries
- **SSE notifications** — one-directional server push without WebSocket overhead

### Frontend
- **Signal stores** — `TasksStore` and `ProjectsStore` replace NgRx for most use cases
- **Optimistic updates** — Kanban drag instantly updates the UI; rolls back on API error
- **HTTP interceptor** — transparently attaches Bearer token; silently refreshes on 401 and replays the original request
- **CDK DragDrop** — Kanban board with connected column lists
- **RxJS search** — `debounceTime` + `switchMap` cancels in-flight requests on every new keystroke
- **SSR-ready** — `afterNextRender` guards Socket.io and browser-only APIs from running on the server

---

## API Reference

| Method | Path                                    | Auth    | Description              |
|--------|-----------------------------------------|---------|--------------------------|
| POST   | /api/auth/register                      | –       | Register new user        |
| POST   | /api/auth/login                         | –       | Login, set refresh cookie|
| POST   | /api/auth/refresh                       | cookie  | Refresh access token     |
| POST   | /api/auth/logout                        | Bearer  | Revoke token (Redis del) |
| GET    | /api/auth/me                            | Bearer  | Current user profile     |
| GET    | /api/projects                           | Bearer  | List user's projects     |
| POST   | /api/projects                           | Bearer  | Create project           |
| GET    | /api/projects/:id                       | Bearer  | Get project + members    |
| PATCH  | /api/projects/:id                       | Bearer  | Update project           |
| POST   | /api/projects/:id/members               | Bearer  | Add member               |
| DELETE | /api/projects/:id/members/:userId       | Bearer  | Remove member            |
| GET    | /api/tasks?projectId=:id                | Bearer  | List tasks (paginated)   |
| GET    | /api/tasks/search?projectId=:id&q=:q    | Bearer  | Full-text search         |
| POST   | /api/tasks                              | manager | Create task              |
| GET    | /api/tasks/:id                          | Bearer  | Get task detail          |
| PATCH  | /api/tasks/:id                          | Bearer  | Update task / move status|
| DELETE | /api/tasks/:id                          | admin   | Delete task              |
| GET    | /api/analytics/projects/:id/summary     | Bearer  | Status + priority counts |
| GET    | /api/analytics/projects/:id/completion  | Bearer  | Completion by member     |
| GET    | /api/notifications/stream               | Bearer  | SSE notification stream  |
| GET    | /api/health                             | –       | Health check             |

---

## Running Tests

```bash
# API — Jest + MongoMemoryServer (no real DB needed)
cd apps/api && npm test

# Angular — Jasmine + Karma
cd apps/web && npm test
```
