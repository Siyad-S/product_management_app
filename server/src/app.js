const express = require('express');
const dotenv = require('dotenv');
const errorHandler = require('./middlewares/errorHandler');
const router = require('./routes');
const { connectDb } = require('./config/db');

dotenv.config();
const app = express();
app.set('trust proxy', 1);

const isProd = process.env.NODE_ENV === 'production';

const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))
  .filter(Boolean);

const allowedOrigins = isProd
  ? envOrigins
  : [...new Set([...envOrigins, 'http://localhost:3000'])];

app.use((req, res, next) => {
  const origin = req.headers.origin ? req.headers.origin.replace(/\/$/, '') : '';
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader(
      'Access-Control-Allow-Methods',
      'GET,POST,PUT,PATCH,DELETE,OPTIONS'
    );
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization'
    );
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'producthub-api' });
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    hasClientUrl: Boolean(process.env.CLIENT_URL),
  });
});

app.use('/api', async (_req, _res, next) => {
  try {
    await connectDb();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api', router);
app.use(errorHandler);

module.exports = app;
