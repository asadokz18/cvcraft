import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import connectDB from './database/connect.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import cvRoutes from './routes/cvRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import templateRoutes from './routes/templateRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import miscRoutes from './routes/miscRoutes.js';

const REQUIRED_ENV = ['MONGODB_URI', 'JWT_SECRET'];
const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
if (missing.length) console.error(`⚠️  Missing environment variables: ${missing.join(', ')}`);
if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) console.warn('⚠️  JWT_SECRET should be at least 32 characters long.');

const app = express();
app.set('trust proxy', 1); // correct client IPs behind Vercel / proxies (for rate limiting)
app.disable('x-powered-by');

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((o) => o.trim().replace(/\/$/, ''));
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error(`CORS: origin ${origin} is not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
app.use(express.json({ limit: '3mb' })); // CVs may contain a compressed base64 profile photo
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test') app.use(morgan('dev'));
app.use(sanitizeRequest);

app.get('/', (_req, res) => res.json({ success: true, name: 'CVCraft API', docs: '/api/health' }));
app.get('/api/health', (_req, res) => res.json({ success: true, status: 'ok', time: new Date().toISOString() }));

app.use('/api', apiLimiter);
// Lazily connect (cached) – works for both a long-running server and serverless functions
app.use('/api', async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    err.statusCode = 503;
    err.message = process.env.NODE_ENV === 'production' ? 'Database unavailable' : `Database connection failed: ${err.message}`;
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/cvs', cvRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', miscRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
if (!process.env.VERCEL && process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => console.log(`🚀 CVCraft API running on http://localhost:${PORT}`));
  connectDB().catch((err) => console.error('❌ MongoDB connection error:', err.message));
}

export default app;
