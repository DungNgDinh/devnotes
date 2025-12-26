# Quick Setup Guide

## Step 1: Create Environment Variable Files

### Backend
Create `backend/.env` file with the following content:

```env
MONGODB_URI=mongodb://localhost:27017/blog-website
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
FRONTEND_URL=http://localhost:3000
```

**Note**: 
- If using MongoDB Atlas, replace `MONGODB_URI` with connection string from Atlas
- Change `JWT_SECRET` to a strong random string

### Frontend
Create `frontend/.env.local` file with the following content:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

**Note**: When deploying to production, change this URL to your production backend URL.

## Step 2: Install Dependencies

### Backend
```bash
cd backend
npm install
```

### Frontend
```bash
cd frontend
npm install
```

## Step 3: Start MongoDB

If using local MongoDB:
```bash
mongod
```

Or use MongoDB Atlas (no local installation needed).

## Step 4: Run the Application

### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

## Step 5: Create Admin User

After the backend is running, create the first admin user:

**Using curl:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\": \"admin\", \"password\": \"your_password\"}"
```

**Or using Postman:**
- Method: POST
- URL: http://localhost:5000/api/auth/register
- Headers: Content-Type: application/json
- Body (JSON):
```json
{
  "username": "admin",
  "password": "your_password"
}
```

## Step 6: Access the Application

- Frontend: http://localhost:3000
- Admin Login: http://localhost:3000/admin/login
- Backend API: http://localhost:5000

Login with the username and password you just created!

---

## Troubleshooting

### Error: "Cannot connect to MongoDB"
- Check if MongoDB is running
- Check `MONGODB_URI` in `backend/.env`
- If using Atlas, check IP whitelist and credentials

### Error: "CORS policy"
- Check `FRONTEND_URL` in `backend/.env` matches frontend URL
- Ensure both backend and frontend are running

### Error: "API request failed"
- Check `NEXT_PUBLIC_API_URL` in `frontend/.env.local`
- Ensure backend is running on port 5000

---

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed production deployment instructions.
