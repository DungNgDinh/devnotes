# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Architecture

MERN stack with decoupled backend and frontend:

- **`backend/`** — Express.js 5 REST API on port 5000, MongoDB via Mongoose
- **`frontend/`** — Next.js 16 (App Router) on port 3000, TypeScript, Tailwind CSS 4

The frontend communicates with the backend via `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:5000`). JWT tokens are stored in `localStorage` after login.

### Backend structure
```
backend/src/
  app.js              # Express app + route registration
  config/db.js        # MongoDB connection
  models/             # Mongoose schemas (User, Post)
  controllers/        # Route handlers
  routes/             # auth.route.js, post.route.js
  middleware/auth.middleware.js  # JWT verification
```

### Frontend structure
```
frontend/app/         # Next.js App Router pages
  page.tsx            # Homepage
  admin/login/        # Login form → stores JWT, redirects to dashboard
  admin/dashboard/    # Protected posts management UI
frontend/src/config/api.ts  # API base URL config
```

### API endpoints
| Method | Path | Auth |
|--------|------|------|
| POST | `/api/auth/register` | Public (always creates a `reader`) |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | JWT required |
| GET | `/api/posts` | Public |
| POST | `/api/posts` | JWT required, `role: admin` |
| GET | `/api/posts/:id` | Public |
| PUT/DELETE | `/api/posts/:id` | JWT required, `role: admin` |

## Development

Run backend and frontend in separate terminals:

```bash
# Terminal 1 — backend
cd backend
npm install
npm run dev        # nodemon, restarts on changes

# Terminal 2 — frontend
cd frontend
npm install
npm run dev        # Next.js dev server with HMR
```

### Environment variables

**`backend/.env`** (required):
```
MONGODB_URI=<MongoDB Atlas connection string>
JWT_SECRET=<secret>
PORT=5000
```

**`frontend/.env.local`** (required):
```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Other commands
```bash
# Frontend
npm run build      # Production build
npm run lint       # ESLint

# Create first admin user (no UI for this)
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"yourpassword"}'
```

## Commit convention

Commit after each completed item in the plan. Format:

```
Phase <number>: <short description of the completed item>
```

Examples:
- `Phase 3: add slug and status fields to Post model`
- `Phase 3: filter published posts with pagination`

## Known gaps

- Dashboard Edit/Delete buttons have no handlers yet
- Homepage post list is not connected to the API
- `/api/auth/register` is unprotected — disable or add a guard after creating the first admin
- Post model uses deprecated Mongoose `.remove()` — should be `.deleteOne()`
