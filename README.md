# Devnotes

A full-stack blog platform with a built-in CMS: a server-rendered **Next.js** storefront for readers, an **admin panel** for managing content, and an **Express REST API** backed by **MongoDB**.

Readers can browse, search, comment and manage their profile. Admins manage posts, comments, categories, navigation menus, users and site settings from a single dashboard.

---

## Features

### Storefront (readers)
- Homepage with a paginated post feed, category pages and case-insensitive search across post titles and content
- Post detail page with Markdown rendering (GFM), cover image, tags, SEO meta tags and related posts (matched by category and tags)
- Comments from signed-in readers or guests, held for moderation before they are published
- Reader accounts: register, log in with username **or** email, forgot / reset password by email, profile page with comment history
- Navigation and footer driven by the CMS (menu and site settings)
- Share button and light / dark mode toggle

### Admin panel
- Dashboard with post, comment and user statistics
- **Posts:** create / edit with a Markdown editor and live preview, draft / published status, tags, category, cover image upload and SEO fields; search by title or `#tag`, filter by status and category
- **Comments:** moderation queue to approve, mark as spam, restore or delete
- **Categories:** CRUD with automatic slugs and post counts
- **Menu:** nested menu items with drag-and-drop reordering
- **Users:** change roles, lock / unlock accounts, reset passwords (admins cannot demote, lock or delete themselves)
- **Site settings:** site info, social links, logo upload and theme colors

### API and security
- 40+ REST endpoints, with public routes separated from an admin API under `/api/admin`
- JWT authentication with role-based access control (`admin` / `reader`)
- Passwords hashed with bcrypt; the role is never accepted from the client on registration
- Server-side token revocation on logout
- Password reset with single-use, SHA-256-hashed tokens that expire after 15 minutes
- Rate limiting and generic responses on password-reset endpoints to prevent account enumeration
- Centralized error handling and input validation
- Admin accounts can only be created with a CLI script, never through a public endpoint

---

## Tech stack

| Layer    | Technologies |
|----------|--------------|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, react-markdown + remark-gfm |
| Backend  | Node.js, Express 5, Mongoose 9, JSON Web Tokens, bcrypt, Multer, Nodemailer, express-rate-limit |
| Database | MongoDB (local or Atlas) |
| Testing  | Jest, Supertest, mongodb-memory-server |

---

## Architecture

```
┌──────────────────────────┐   HTTP / JSON    ┌──────────────────────────┐        ┌───────────┐
│  Next.js (port 3000)     │ ───────────────▶ │  Express API (port 5000) │ ─────▶ │  MongoDB  │
│  • storefront  /         │   Bearer JWT     │  • /api/*        public  │        └───────────┘
│  • admin panel /admin/*  │                  │  • /api/admin/*  admin   │
└──────────────────────────┘                  └──────────────────────────┘
```

The frontend and backend are fully decoupled and talk only through the REST API.

```
devnotes/
├── backend/
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── models/         # User, Post, Comment, Category, MenuItem, SiteSetting
│   │   ├── controllers/    # Route handlers
│   │   ├── routes/         # Public routes + admin router
│   │   ├── middleware/     # Auth, role guard, uploads, error handler
│   │   └── utils/          # Mailer, token blacklist, error helpers
│   ├── scripts/            # createAdmin.js
│   └── tests/              # Jest + Supertest integration tests
└── frontend/
    ├── app/
    │   ├── (site)/         # Storefront: home, category, post, search, auth, profile
    │   └── admin/          # Admin panel: dashboard, posts, comments, categories, menu, users, settings
    └── src/
        ├── components/     # Admin and storefront components
        ├── lib/            # API client, auth helpers, data fetching
        └── config/         # API endpoints
```

---

## Getting started

### Prerequisites
- Node.js 20+
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Clone and install
```bash
git clone https://github.com/DungNgDinh/devnotes.git
cd devnotes

cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment variables
```bash
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

**`backend/.env`**

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string, with the database name in the path |
| `JWT_SECRET` | Secret used to sign JWTs. Use a long random string |
| `PORT` | API port (default `5000`) |
| `FRONTEND_URL` | Frontend origin, used for CORS and password-reset links |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | SMTP settings for password-reset emails ([Ethereal](https://ethereal.email) works for local development) |

**`frontend/.env.local`**

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend URL, e.g. `http://localhost:5000` |

### 3. Create an admin account
```bash
cd backend
node scripts/createAdmin.js <username> <email> <password>
```

### 4. Run
```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

- Storefront: http://localhost:3000
- Admin panel: http://localhost:3000/admin/login
- API: http://localhost:5000

---

## Testing

The backend has **131 integration tests across 12 suites**. They cover authentication, role guards, every admin resource, comments, uploads and the password-reset flow. Tests run against an in-memory MongoDB, so no database setup is needed.

```bash
cd backend
npm test
```

---

## API overview

All `/api/admin/*` routes require a valid JWT with `role: admin`.

| Resource | Public | Admin |
|----------|--------|-------|
| Auth | `POST /api/auth/register`, `/login`, `/logout`, `/forgot-password`, `/reset-password` · `GET/PATCH /api/auth/me`, `PATCH /me/password`, `GET /me/comments` | — |
| Posts | `GET /api/posts` (pagination, `?tag=`, `?category=`, `?search=`) · `GET /api/posts/:id`, `/slug/:slug`, `/:id/related` | `GET/POST /api/admin/posts` · `GET/PUT/DELETE /api/admin/posts/:id` · `POST /api/admin/posts/upload-cover` |
| Comments | `GET/POST /api/posts/:id/comments` | `GET /api/admin/comments` · `GET/PATCH/DELETE /api/admin/comments/:id` |
| Categories | `GET /api/categories` | `GET/POST /api/admin/categories` · `PUT/DELETE /api/admin/categories/:id` |
| Menu | `GET /api/menu` | `GET/POST /api/admin/menu` · `PATCH /api/admin/menu/reorder` · `PUT/DELETE /api/admin/menu/:id` |
| Users | — | `GET /api/admin/users` · `GET/PATCH/DELETE /api/admin/users/:id` |
| Settings | `GET /api/settings` | `PUT /api/admin/settings` · `POST /api/admin/settings/upload-logo` |
| Stats | — | `GET /api/admin/stats` |

`/api/auth/me` routes require a signed-in user. `POST /api/posts/:id/comments` accepts both signed-in readers and guests.

---

## Next steps
- Move the token blacklist from memory to Redis so revocations survive restarts and work across instances
- Add a CI pipeline to run lint and tests on every push
- Deploy (Vercel for the frontend, a Node host for the API, MongoDB Atlas)
- Scheduled publishing for posts
