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
  models/                         # Mongoose schemas: User, Post, Comment, Category, MenuItem, SiteSetting
  controllers/                    # Route handlers: admin, category, comment, post, user, menuItem, siteSetting
  routes/
    auth.route.js                 # register/login/logout
    post.route.js                 # public post routes only (list/slug/:id)
    category.route.js             # public category list
    menu.route.js                 # public menu list
    settings.route.js             # public site settings (GET only)
    admin.route.js                # every /api/admin/* route: stats, posts, comments, categories, menu, users, settings (all admin-only)
  middleware/
    auth.middleware.js            # JWT verification, checks token blacklist
    requireRole.middleware.js     # requireRole('admin') — reads req.user.role, 403 on mismatch
    upload.middleware.js          # multer config: uploadCoverImage (posts), uploadLogoImage (settings)
  utils/tokenBlacklist.js         # In-memory revoked-token set, used by /auth/logout
backend/scripts/createAdmin.js    # One-off script to create an admin user directly via Mongoose
```

### Frontend structure
```
frontend/app/
  (site)/                         # Storefront route group — public pages, own layout.tsx (header/footer), own site.css
    layout.tsx                    # Fetches menu (/api/menu) + site settings (/api/settings), wraps children in SiteHeader/SiteFooter
    page.tsx                      # Homepage — paginated post grid via getPosts()
    category/[slug]/page.tsx      # Posts filtered by category slug, reuses PostCard/Pagination
    blog/[slug]/page.tsx          # Post detail — fetches by slug, renders Markdown content via PostContent
  admin/layout.tsx                # Admin shell: auth guard (token + role==='admin'), renders AdminSidebar
  admin/admin.css                 # Design tokens for the admin area, scoped to #admin-root
  admin/login/                    # Login form → stores JWT, redirects to dashboard
  admin/dashboard/                # Stats cards + recent posts overview
  admin/posts/                    # Post list (page.tsx), new/ and [id]/ edit pages (both render PostForm)
  admin/comments/                 # Comment list (page.tsx) + [id]/ detail page
  admin/categories/               # Category list (page.tsx), new/ and [id]/ form pages (both render CategoryForm)
  admin/menu/                     # Menu list (page.tsx, drag-to-reorder), new/ and [id]/ form pages (both render MenuItemForm)
  admin/users/                    # User list (page.tsx) + [id]/ edit page (role, active/locked, password reset)
  admin/settings/                 # Site settings page (site info, social links, logo upload, theme colors)
frontend/src/
  config/api.ts                   # API_URL + API_ENDPOINTS
  lib/apiClient.ts                # apiFetch() — attaches JWT, redirects to /admin/login on 401
  lib/auth.ts                     # getTokenRole() — decodes role out of the JWT (jwt-decode)
  components/admin/AdminSidebar.tsx  # Nav: Dashboard, Posts, Comments, Categories, Menu, Users, Settings
  components/admin/PostForm.tsx      # Shared create/edit form for Posts
  components/admin/CategoryForm.tsx  # Shared create/edit form for Categories
  components/admin/MenuItemForm.tsx  # Shared create/edit form for Menu items
  components/site/SiteHeader.tsx     # Storefront header: nav from menuItems, login/account dropdown via useAuthToken
  components/site/SiteFooter.tsx     # Storefront footer: site info/social links
  components/site/PostCard.tsx       # Post summary card (cover image, category, tags, excerpt), reused on homepage/category page
  components/site/PostContent.tsx    # Renders post.content as Markdown (react-markdown + remark-gfm)
  components/site/Pagination.tsx     # Page-number links, takes pagination info + basePath
  components/site/types.ts           # NavItem, SiteInfo shared types
  components/site/constants.ts       # DEFAULT_SITE_NAME fallback
  lib/posts.ts                       # getPosts()/getPostBySlug(), Post type, excerptOf() for card excerpts
  lib/useAuthToken.ts                # Client hook: reads JWT from localStorage, exposes isLoggedIn/username/role/logout()
```

### API endpoints
| Method | Path | Auth | Notes |
|--------|------|------|-------|
| POST | `/api/auth/register` | Public | Body: `{ username, email, password }`; always creates `role: 'reader'`; role is never taken from the client |
| POST | `/api/auth/login` | Public | Body: `{ identifier, password }` — `identifier` matches either `username` or `email`; returns JWT with `{ userId, role }` payload; `403` if `isActive` is false |
| POST | `/api/auth/logout` | JWT required | Adds token to the in-memory blacklist |
| GET | `/api/posts` | Public | Published only, paginated (`?page=&limit=`), tag filter (`?tag=a,b`, OR logic) |
| GET | `/api/posts/slug/:slug` | Public | Published only |
| GET | `/api/posts/:id` | Public | Published only |
| GET | `/api/categories` | Public | Full list, sorted by name, includes `postCount` per category |
| GET | `/api/menu` | Public | Full menu tree, sorted by `order`, `parentId` populated with `label` |
| GET | `/api/settings` | Public | Site info, social links, theme colors (returns schema defaults if no document exists yet) |
| GET | `/api/admin/stats` | JWT + `role: admin` | Post (draft/published), comment (pending/approved/spam), user (admin/reader) counts for the dashboard |
| GET | `/api/admin/posts` | JWT + `role: admin` | All statuses, paginated, `?status=`, `?search=` (title regex, or `#tag` for tag regex) |
| GET | `/api/admin/posts/:id` | JWT + `role: admin` | Any status |
| POST | `/api/admin/posts` | JWT + `role: admin` | Body: `title, content, status, tags, coverImage, category, seo` |
| POST | `/api/admin/posts/upload-cover` | JWT + `role: admin` | `multipart/form-data`, field `coverImage`, stored under `backend/uploads/` |
| PUT | `/api/admin/posts/:id` | JWT + `role: admin` | Same body as create, partial update |
| DELETE | `/api/admin/posts/:id` | JWT + `role: admin` | |
| GET | `/api/admin/comments` | JWT + `role: admin` | All statuses, paginated, `?status=`, populates `postId`/`userId` |
| GET | `/api/admin/comments/:id` | JWT + `role: admin` | |
| PATCH | `/api/admin/comments/:id` | JWT + `role: admin` | Body: `{ status }`, one of `pending`/`approved`/`spam` |
| DELETE | `/api/admin/comments/:id` | JWT + `role: admin` | |
| GET | `/api/admin/categories` | JWT + `role: admin` | Full list, includes `postCount` per category |
| POST | `/api/admin/categories` | JWT + `role: admin` | Body: `{ name }`; duplicate name/slug → `400` |
| PUT | `/api/admin/categories/:id` | JWT + `role: admin` | Body: `{ name, slug }` |
| DELETE | `/api/admin/categories/:id` | JWT + `role: admin` | |
| GET | `/api/admin/menu` | JWT + `role: admin` | Same as public `/api/menu`, admin-gated |
| POST | `/api/admin/menu` | JWT + `role: admin` | Body: `{ label, url, order, parentId }` |
| PATCH | `/api/admin/menu/reorder` | JWT + `role: admin` | Body: `{ items: [{ id, order }] }`, bulk-updates `order` |
| PUT | `/api/admin/menu/:id` | JWT + `role: admin` | Body: `{ label, url, order, parentId }`, partial update |
| DELETE | `/api/admin/menu/:id` | JWT + `role: admin` | |
| GET | `/api/admin/users` | JWT + `role: admin` | Paginated (`?page=&limit=`), password excluded |
| GET | `/api/admin/users/:id` | JWT + `role: admin` | Password excluded |
| PATCH | `/api/admin/users/:id` | JWT + `role: admin` | Body: `{ role?, isActive?, password? }`; an admin cannot demote or deactivate their own account |
| DELETE | `/api/admin/users/:id` | JWT + `role: admin` | An admin cannot delete their own account |
| PUT | `/api/admin/settings` | JWT + `role: admin` | Body: any subset of the `SiteSetting` schema; upserts the single settings document |
| POST | `/api/admin/settings/upload-logo` | JWT + `role: admin` | `multipart/form-data`, field `logo`, stored under `backend/uploads/` |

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

**Storefront/reader-facing screens** (login, signup, forgot/reset password, profile, homepage, category, post detail, search results) are in the same "Devnotes" project (`projectId: 30390acd-5f47-403e-ada8-9f37643ca611`), as `*.dc.html` files — e.g. `FE Login.dc.html`, `FE Signup.dc.html`, `Forgot Password.dc.html`, `Profile.dc.html`, `Homepage FE.dc.html`, `Post Detail.dc.html`, `Search Results.dc.html`, `Category Page.dc.html`.

**Do NOT use WebFetch or the Artifact tool on the `claude.ai/design/...` URL above — it always 403s (needs a browser session, not a server-side fetch).** Instead, read it directly via the `DesignSync` tool (load its schema first with `ToolSearch("select:DesignSync")` if it isn't loaded yet):
1. `DesignSync.list_files({ projectId: "30390acd-5f47-403e-ada8-9f37643ca611" })` — lists every screen file in the project.
2. `DesignSync.get_file({ projectId: "30390acd-5f47-403e-ada8-9f37643ca611", path: "<file from the list>" })` — returns the full `.dc.html` source: inline styles as JS objects, component state/logic in the `<script type="text/x-dc">` block, and the actual copy/labels used. This is the design spec — translate it into the project's real stack (React/Next.js components, Tailwind/CSS) rather than embedding the `.dc.html` as-is.

This only works for reading; `DesignSync`'s write methods (`finalize_plan`/`write_files`/etc.) are for pushing a local component library back to a design-system-type project and are not relevant to pulling screen designs for implementation here.

## Roadmap

Work is planned in `.claude/plan.md` (overall phased roadmap) plus three parallel tracks with their own detailed plans:
- `.claude/plan-track-a.md` — Admin Panel (`/admin/*`). Phases A0–A7 are all complete (shell, dashboard, posts, comments, categories, menu, users, settings).
- `.claude/plan-track-b.md` — Storefront. Phases B0–B2 complete (shell, homepage, category page); B3 (post detail — comments, related posts) in progress. B4–B7 (search, reader auth, profile, share/dark mode) not started.
- `.claude/plan-track-c.md` — Backlog of future ideas (e.g. scheduled publishing), not yet planned in technical detail.

## Workflow

This is a personal learning project. For every plan item (or group of items) worked on:

1. **Plan first** — read the relevant plan file + roadmap items, then propose a concrete implementation plan before writing any code.
2. **Wait for approval** — do not start coding until the user explicitly approves the plan.
3. **Code** — implement exactly what was approved.
4. **Wait for review** — after coding, stop and let the user review the changes. Do not commit automatically.
5. **Commit only after approval** — commit only once the user explicitly approves, following the commit convention below. Also tick the completed item's checkbox in the relevant `.claude/plan*.md` file as part of that commit.

## Commit convention

Commit after each completed item in the plan. Format:

```
Phase <number>: <short description of the completed item>
```

Examples:
- `Phase 3: add slug and status fields to Post model`
- `Phase A0: add admin shell layout with fixed sidebar and design tokens`

