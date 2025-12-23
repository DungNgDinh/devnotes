const express = require('express');
const connectDB = require('./config/db');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Connect MongoDB
connectDB();

// Routes
const postRoute = require('./routes/post.route');
app.use('/api/posts', postRoute);

// Root route
app.get('/', (req, res) => res.send('Backend with MongoDB is running 🚀'));

// Start server
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
