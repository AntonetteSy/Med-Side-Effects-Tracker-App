import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import medsRoutes from './src/routes/meds.js';
import logsRoutes from './src/routes/logs.js';

const app = express();
app.use(cors({ origin: '*' })); // opened for demo purposes
app.use(express.json());

const PORT = 5002;

// Environment variables
const MONGO_URI = process.env.MONGO_URI;

// Connect to MongoDB
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error:', err));

// JWT Middleware
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.username;
    next();
  } catch (err) {
    console.error('JWT verification error:', err);
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Health check route
app.get('/', (req, res) => {
  res.json({ status: 'Logs Service is running', timestamp: new Date() });
});

// API routes with JWT protection
app.use('/logs/medications', verifyToken, medsRoutes);
app.use('/logs/logs', verifyToken, logsRoutes);


// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error' });
});

// Start server
app.listen(PORT, '0.0.0.0', () => console.log(`Logs Service running on port ${PORT}`));
