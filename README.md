# Blog Website - MERN Stack

A blog website application built with MERN Stack (MongoDB, Express, React, Next.js).

## 🚀 Quick Start

### Requirements
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### Installation and Run

#### 1. Backend
```bash
cd backend
npm install
# Create .env file with content:
# MONGODB_URI=mongodb://localhost:27017/blog-website
# JWT_SECRET=your_secret_key
# PORT=5000
# FRONTEND_URL=http://localhost:3000
npm run dev
```

#### 2. Frontend
```bash
cd frontend
npm install
# Create .env.local file with content:
# NEXT_PUBLIC_API_URL=http://localhost:5000
npm run dev
```

#### 3. Access
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Admin: http://localhost:3000/admin/login

## 📁 Project Structure

```
blog-website/
├── backend/          # Express.js API Server
│   ├── src/
│   │   ├── config/   # Database config
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routes/
│   └── package.json
├── frontend/         # Next.js Frontend
│   ├── app/          # Next.js App Router
│   └── package.json
└── DEPLOYMENT.md     # Detailed deployment guide
```

## 📚 Documentation

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

## 🔧 Environment Variables

### Backend (.env)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT
- `PORT`: Port for backend server
- `FRONTEND_URL`: Frontend URL (for CORS)

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL`: Backend API URL

## 📝 Notes

- Ensure MongoDB is running before starting backend
- Create first admin user via API `/api/auth/register`
- Do not commit `.env` files to Git

## 🐛 Troubleshooting

See Troubleshooting section in [DEPLOYMENT.md](./DEPLOYMENT.md)
