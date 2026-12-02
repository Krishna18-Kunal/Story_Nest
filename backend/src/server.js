
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const postsRouter = require('./routes/posts');
const authRouter = require('./routes/auth');
const reviewsRouter = require('./routes/reviews');
const questionsRouter = require('./routes/questions');
const premiumRouter = require('./routes/premium');
const aiRouter = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 5000;

// Render runs behind a proxy. Trust its proxy headers for HTTPS requests.
app.set('trust proxy', 1);

// Allowed frontend origins.
const allowedOrigins = (
  process.env.CLIENT_ORIGIN ||
  'http://localhost:5173'
)
  .split(',')
  .map(origin => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// CORS configuration: credentials are required for cookie authentication.
app.use(cors({
  origin(origin, callback) {
    // Allow requests without an Origin header (for example, server health checks).
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/+$/, '');

    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    return callback(
      new Error(`CORS blocked origin: ${origin}`)
    );
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Razorpay-Signature'
  ]
}));

// Razorpay webhook must receive the original raw body.
// Keep this before express.json().
app.use(
  '/premium/webhook',
  express.raw({ type: 'application/json' })
);

// Parse incoming request bodies and cookies.
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Additional origin check for state-changing requests.
app.use((req, res, next) => {
  const methodsToCheck = ['POST', 'PUT', 'PATCH', 'DELETE'];
  const origin = req.headers.origin;

  if (
    methodsToCheck.includes(req.method) &&
    origin &&
    !allowedOrigins.includes(origin.replace(/\/+$/, ''))
  ) {
    return res.status(403).json({
      success: false,
      message: 'Request origin is not allowed.'
    });
  }

  next();
});

// API information
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Story Nest API is running.',
    routes: [
      '/auth',
      '/posts',
      '/reviews',
      '/questions',
      '/premium',
      '/ai'
    ]
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    database: mongoose.connection.readyState === 1
      ? 'connected'
      : 'disconnected'
  });
});

// Application routes
app.use('/auth', authRouter);
app.use('/posts', postsRouter);
app.use('/reviews', reviewsRouter);
app.use('/questions', questionsRouter);
app.use('/premium', premiumRouter);
app.use('/ai', aiRouter);

// Central error handler
app.use((err, req, res, next) => {
  console.error(err.stack || err);

  if (err.message?.startsWith('CORS blocked origin:')) {
    return res.status(403).json({
      success: false,
      message: err.message
    });
  }

  if (err.name === 'MulterError') {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'production'
      ? undefined
      : err.message
  });
});

// Start server
async function start() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing. Configure backend environment variables.');
    process.exit(1);
  }

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error(
      'JWT_SECRET must be set to a random string of at least 32 characters.'
    );
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB Atlas connected successfully');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Story Nest API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

start();
