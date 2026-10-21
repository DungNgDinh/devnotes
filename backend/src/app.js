const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const cors = require('cors');
dotenv.config({ path: path.join(__dirname, '../.env') });

const postRoute = require('./routes/post.route');
const authRoute = require('./routes/auth.route');
const adminRoute = require('./routes/admin.route');
const categoryRoute = require('./routes/category.route');
const menuRoute = require('./routes/menu.route');
const settingsRoute = require('./routes/settings.route');
const errorHandler = require('./middleware/errorHandler.middleware');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Connect MongoDB
const connectDB = require('./config/db');
connectDB();

// Routes
app.use('/api/posts', postRoute);
app.use('/api/auth', authRoute);
app.use('/api/admin', adminRoute);
app.use('/api/categories', categoryRoute);
app.use('/api/menu', menuRoute);
app.use('/api/settings', settingsRoute);

// Root route
app.get('/', (req, res) => res.send('Backend with MongoDB is running 🚀'));

// 404 handler for unmatched routes
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Centralized error handler — must be registered last
app.use(errorHandler);

// Start server
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
