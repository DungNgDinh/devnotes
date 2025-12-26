# MERN Blog Website Deployment Guide

## 📋 Table of Contents
1. [System Requirements](#system-requirements)
2. [Backend Configuration](#backend-configuration)
3. [Frontend Configuration](#frontend-configuration)
4. [Local Deployment](#local-deployment)
5. [Production Deployment](#production-deployment)
6. [Troubleshooting](#troubleshooting)

---

## 🔧 System Requirements

- **Node.js**: v18+ 
- **MongoDB**: v6+ (or MongoDB Atlas)
- **npm** or **yarn**

---

## ⚙️ Backend Configuration

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Create `.env` file in `backend/` directory
```bash
cp .env.example .env
```

### 3. Configure `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/blog-website
# Or MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/blog-website

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
FRONTEND_URL=http://localhost:3000
```

### 4. Run Backend:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

Backend will run at: `http://localhost:5000`

---

## 🎨 Frontend Configuration

### 1. Install dependencies
```bash
cd frontend
npm install
```

### 2. Create `.env.local` file in `frontend/` directory
```bash
cp .env.example .env.local
```

### 3. Configure `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 4. Build and run Frontend:
```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

Frontend will run at: `http://localhost:3000`

---

## 🚀 Local Deployment

### Step 1: Start MongoDB
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud)
```

### Step 2: Run Backend
```bash
cd backend
npm install
npm run dev
```

### Step 3: Run Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```

### Step 4: Access the application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Admin Login: http://localhost:3000/admin/login

---

## 🌐 Production Deployment

### Option 1: Deploy to VPS/Server

#### Backend (using PM2):
```bash
# Install PM2
npm install -g pm2

# Run backend with PM2
cd backend
pm2 start src/app.js --name "blog-backend"
pm2 save
pm2 startup
```

#### Frontend:
```bash
cd frontend
npm run build
pm2 start npm --name "blog-frontend" -- start
```

### Option 2: Deploy to Heroku

#### Backend:
```bash
cd backend
heroku create your-backend-app
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_jwt_secret
heroku config:set FRONTEND_URL=https://your-frontend-app.herokuapp.com
git push heroku main
```

#### Frontend:
```bash
cd frontend
heroku create your-frontend-app
heroku config:set NEXT_PUBLIC_API_URL=https://your-backend-app.herokuapp.com
git push heroku main
```

### Option 3: Deploy to Vercel (Frontend) + Railway/Render (Backend)

#### Backend (Railway/Render):
1. Connect GitHub repository
2. Add environment variables:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `FRONTEND_URL` (Vercel URL)
3. Auto deploy

#### Frontend (Vercel):
1. Connect GitHub repository
2. Add environment variable:
   - `NEXT_PUBLIC_API_URL` (backend URL)
3. Auto deploy

---

## 🔐 Create Admin User

After deploying the backend, you need to create the first admin user:

```bash
# Using Postman or curl
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "your_password"}'
```

**Note**: After creating admin, you should remove or protect the `/api/auth/register` route in production.

---

## 🐛 Troubleshooting

### MongoDB connection error
- Check `MONGODB_URI` in `.env`
- Ensure MongoDB is running
- Check firewall/network

### CORS error
- Check `FRONTEND_URL` in backend `.env`
- Ensure URL matches frontend URL

### API connection failed
- Check `NEXT_PUBLIC_API_URL` in frontend `.env.local`
- Ensure backend is running
- Check network/firewall

### Next.js build error
```bash
# Clear cache and rebuild
cd frontend
rm -rf .next
npm run build
```

---

## 📝 Notes

- **Security**: Change `JWT_SECRET` to a strong random value in production
- **MongoDB**: Should use MongoDB Atlas for production
- **HTTPS**: Use HTTPS in production
- **Environment Variables**: Do not commit `.env` files to Git

---

## ✅ Deployment Checklist

- [ ] Backend `.env` is configured
- [ ] Frontend `.env.local` is configured
- [ ] MongoDB is connected
- [ ] Backend is running without errors
- [ ] Frontend build is successful
- [ ] Admin user is created
- [ ] CORS is configured correctly
- [ ] API URL is configured correctly in frontend

---

Good luck with your deployment! 🎉
