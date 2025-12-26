# Frontend - Next.js

Next.js frontend for blog website.

## Installation

```bash
npm install
```

## Configuration

Create `.env.local` file in `frontend/` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Run

```bash
# Development
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

The application will run at [http://localhost:3000](http://localhost:3000)

## Structure

- `app/` - Next.js App Router
  - `admin/` - Admin pages
    - `login/` - Login page
    - `dashboard/` - Post management dashboard
