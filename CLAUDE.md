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
  app.js                          # Express app + route registration
  config/db.js                    # MongoDB connection
  models/                         # Mongoose schemas (User, Post)
  controllers/                    # Route handlers
  routes/                         # auth.route.js, post.route.js
  middleware/
    auth.middleware.js            # JWT verification, checks token blacklist
    requireRole.middleware.js     # requireRole('admin') — reads req.user.role, 403 on mismatch
  utils/tokenBlacklist.js         # In-memory revoked-token set, used by /auth/logout
backend/scripts/createAdmin.js    # One-off script to create an admin user directly via Mongoose
```

### Frontend structure
```
frontend/app/
  page.tsx                        # Homepage
  admin/layout.tsx                # Admin shell: auth guard (token + role==='admin'), renders AdminSidebar
  admin/admin.css                 # Design tokens for the admin area, scoped to #admin-root
  admin/login/                    # Login form → stores JWT, redirects to dashboard
  admin/dashboard/                # Post management UI (table + create/edit/delete)
frontend/src/
  config/api.ts                   # API_URL + API_ENDPOINTS
  lib/apiClient.ts                # apiFetch() — attaches JWT, redirects to /admin/login on 401
  lib/auth.ts                     # getTokenRole() — decodes role out of the JWT (jwt-decode)
  components/admin/AdminSidebar.tsx  # Nav: Dashboard, Posts, Comments, Categories, Menu, Users, Settings
```

### API endpoints
| Method | Path | Auth | Notes |
|--------|------|------|-------|
| POST | `/api/auth/register` | Public | Always creates `role: 'reader'`; role is never taken from the client |
| POST | `/api/auth/login` | Public | Returns JWT with `{ userId, role }` payload |
| POST | `/api/auth/logout` | JWT required | Adds token to the in-memory blacklist |
| GET | `/api/posts` | Public | Published only, paginated (`?page=&limit=`), tag filter (`?tag=a,b`, OR logic) |
| GET | `/api/posts/admin` | JWT + `role: admin` | All statuses (draft + published), paginated |
| GET | `/api/posts/slug/:slug` | Public | Published only |
| GET | `/api/posts/:id` | Public | Published only |
| POST | `/api/posts` | JWT + `role: admin` | Body: `title, content, status, tags` |
| PUT | `/api/posts/:id` | JWT + `role: admin` | Body: `title, content, status, tags` |
| DELETE | `/api/posts/:id` | JWT + `role: admin` | |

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

**`backend/.env`** (required, see `backend/.env.example`):
```
MONGODB_URI=<MongoDB connection string, database name in the path>
JWT_SECRET=<secret>
PORT=5000
FRONTEND_URL=http://localhost:3000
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

# Create an admin user (no public endpoint for this — by design)
cd backend
node scripts/createAdmin.js <username> <password>
```

## Design reference

Admin panel UI is designed in Claude Design ("Devnotes" project): https://claude.ai/design/p/30390acd-5f47-403e-ada8-9f37643ca611?via=share

Requires claude.ai login with access to the project — not viewable by anyone without permission. Screens covered: Dashboard (stat cards + recent posts), Posts list/edit (status, category, tags, cover image, SEO fields, markdown write/preview), Comments list/detail (approve/spam/delete), Categories, Menu (drag-to-reorder), Users list/detail (role, active/locked, password change), Site Settings (site info, social links, light/dark theme colors). Style: Bloom & Co. design system (pine/terracotta/ivory palette, Cormorant Garamond + Work Sans), matching `frontend/app/admin/admin.css`.

## Roadmap

Work is planned in `.claude/plan.md` (overall phased roadmap) plus three parallel tracks with their own detailed plans:
- `.claude/plan-track-a.md` — Admin Panel (`/admin/*`), current focus
- `.claude/plan-track-b.md` — Storefront (not started alongside Track A per current decision)
- `.claude/plan-track-c.md` — pending, not yet planned in detail

## Commit convention

Commit after each completed item in the plan. Format:

```
Phase <number>: <short description of the completed item>
```

Examples:
- `Phase 3: add slug and status fields to Post model`
- `Phase A0: add admin shell layout with fixed sidebar and design tokens`

## Known gaps

- Homepage (`app/page.tsx`) still expects `GET /api/posts` to return a raw array; the endpoint now returns `{ posts, pagination }`, so the post list silently renders empty
- Admin dashboard (`app/admin/dashboard/page.tsx`) still calls the public `GET /api/posts` (published only) instead of `GET /api/posts/admin` — drafts aren't visible/manageable, and the response shape mismatch (raw array vs `{ posts, pagination }`) is the same bug as above
- Post model has no `coverImage`, `category`, or `seo` (metaTitle/metaDescription) fields yet — designed in Claude Design, not yet built (Track A Phase A2)
- No `Comment`, `Category`, `MenuItem`, or `SiteSetting` models yet — sidebar links to `/admin/comments`, `/admin/categories`, `/admin/menu`, `/admin/users`, `/admin/settings` but none of those pages/APIs exist (Track A Phases A3–A7)
- `GET /api/admin/stats` (Track A Phase A1) not implemented
