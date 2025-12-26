# Backend API

Express.js backend for blog website.

## Installation

```bash
npm install
```

## Configuration

Create `.env` file in `backend/` directory:

```env
MONGODB_URI=mongodb://localhost:27017/blog-website
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
FRONTEND_URL=http://localhost:3000
```

## Run

```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create admin user (use only once)
- `POST /api/auth/login` - Login

### Posts (requires authentication)
- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get post by ID
- `POST /api/posts` - Create new post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
