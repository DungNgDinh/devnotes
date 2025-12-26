# 💡 Deployment Suggestions for MERN Blog Website

These are suggestions for you to deploy the project yourself, **NO code has been modified**, just guidance!

## 🔴 Issues to Fix Before Deployment

### 1. **Backend - Database Connection (`backend/src/config/db.js`)**

**Issue**: Current code disconnects immediately after connecting, which will prevent the server from using the database.

**Suggested fix**:
```javascript
// Instead of function run() and disconnect(), you should:
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, clientOptions);
    console.log("✅ Successfully connected to MongoDB!");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
}

// REMOVE the disconnect() in the finally block
// DO NOT disconnect, keep the connection open for the server to use

module.exports = connectDB;
```

### 2. **Backend - CORS Configuration (`backend/src/app.js`)**

**Issue**: Frontend cannot call API from backend due to missing CORS.

**Suggested addition**:
```javascript
const cors = require('cors'); // Already in package.json

// Add after const app = express();
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
```

### 3. **Backend - Auth Middleware (`backend/src/app.js`)**

**Issue**: Route `/api/auth/login` has authMiddleware, but login doesn't need auth!

**Suggested fix**:
```javascript
// Posts route needs auth
app.use('/api/posts', authMiddleware, postRoute);

// Auth route does NOT need auth middleware (to allow login)
app.use('/api/auth', authRoute);
```

### 4. **Backend - Environment Variables**

**Suggestion**: Create `backend/.env` file:
```env
MONGODB_URI=mongodb://localhost:27017/blog-website
# Or MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/blog-website

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
FRONTEND_URL=http://localhost:3000
```

And modify `backend/src/app.js`:
```javascript
const PORT = process.env.PORT || 5000; // Instead of hardcoded PORT = 5000
```

### 5. **Frontend - API URL Configuration**

**Issue**: Hardcoded `localhost:5000` in code, cannot deploy to production.

**Suggestion**: 
- Create `frontend/.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

- Modify `frontend/app/admin/login/page.tsx`:
```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// In fetch:
fetch(`${API_URL}/api/auth/login`, { ... })
```

- Modify `frontend/app/admin/dashboard/page.tsx` similarly:
```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

fetch(`${API_URL}/api/posts`, { ... })
```

## 📋 Deployment Checklist

### Local Setup:
- [ ] Create `backend/.env` with environment variables
- [ ] Create `frontend/.env.local` with `NEXT_PUBLIC_API_URL`
- [ ] Fix database connection (don't disconnect)
- [ ] Add CORS to backend
- [ ] Fix auth route (login doesn't need auth)
- [ ] Install dependencies: `npm install` in both backend and frontend
- [ ] Start MongoDB
- [ ] Run backend: `cd backend && npm run dev`
- [ ] Run frontend: `cd frontend && npm run dev`
- [ ] Create admin user via API `/api/auth/register`

### Production Deployment:

#### Option 1: VPS/Server
- [ ] Setup MongoDB (local or Atlas)
- [ ] Deploy backend with PM2: `pm2 start src/app.js`
- [ ] Build frontend: `npm run build`
- [ ] Deploy frontend with PM2 or serve static files
- [ ] Configure reverse proxy (Nginx) if needed
- [ ] Setup SSL/HTTPS

#### Option 2: Heroku
- [ ] Create Heroku app for backend
- [ ] Create Heroku app for frontend
- [ ] Set environment variables on Heroku dashboard
- [ ] Deploy via Git

#### Option 3: Vercel (Frontend) + Railway/Render (Backend)
- [ ] Deploy backend to Railway/Render
- [ ] Set environment variables
- [ ] Deploy frontend to Vercel
- [ ] Set `NEXT_PUBLIC_API_URL` on Vercel

## 🔐 Security Notes

1. **JWT_SECRET**: Change to a strong random string in production
2. **MongoDB**: Should use MongoDB Atlas with authentication
3. **HTTPS**: Always use HTTPS in production
4. **Environment Variables**: Do not commit `.env` files to Git
5. **Register Route**: Should disable or protect `/api/auth/register` route after creating admin

## 📚 Reference Documentation

- MongoDB Atlas: https://www.mongodb.com/cloud/atlas
- Next.js Deployment: https://nextjs.org/docs/deployment
- Express.js Best Practices: https://expressjs.com/en/advanced/best-practice-security.html
- PM2: https://pm2.keymetrics.io/

---

**Note**: These are just suggestions, you decide whether to apply them or not! 😊
