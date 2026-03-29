const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const path = require('path');
const db = require('./database/models'); // Import database models
require('dotenv').config();

const app = express();

// --- Middlewares ---

// CORS policy
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175'
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true
}));

// Security headers
app.use(helmet());

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});
app.use('/api/', apiLimiter);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Request logging
app.use(morgan('dev'));

const apiRouter = require('./routes/api');

// --- API Routes ---
app.use('/api/v1', apiRouter);

// --- Frontend Static Hosting ---

// 1. Admin Dashboard (Hosted at /admin)
// NOTE: Admin must be built with `base: '/admin/'` in vite.config.ts
const adminDistPath = path.join(__dirname, '../../admin/dist');
app.use('/admin', express.static(adminDistPath));
app.get('/admin/*', (req, res) => {
  res.sendFile(path.join(adminDistPath, 'index.html'));
});

// 2. Public Website (Hosted at /)
// NOTE: Website must be built with `base: '/'`
const websiteDistPath = path.join(__dirname, '../../website/dist');
app.use(express.static(websiteDistPath));

// Healthcheck
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'API is running' });
});

// SPA Fallback for Public Website (must be last)
app.get('/*', (req, res) => {
  // If it's an API request that 404'd, don't serve index.html
  if (req.originalUrl.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'API Route not found' });
  }

  res.sendFile(path.join(websiteDistPath, 'index.html'), (err) => {
    if (err) {
      res.status(404).json({
        success: false,
        message: 'Public website not found. Please build it first.'
      });
    }
  });
});

// Centralized error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 3000;

// Auto-sync database models and then start the server
db.sequelize.sync()
  .then(() => {
    console.log('Database synchronized');
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to sync database: ', err);
  });

module.exports = app;
