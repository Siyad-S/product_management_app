const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const errorHandler = require('./middlewares/errorHandler');
const router = require('./routes');
const { connectDb } = require('./config/db');

dotenv.config();
const app = express();
app.set('trust proxy', 1);

const isProd = process.env.NODE_ENV === 'production';

const rawClientUrl = isProd
  ? process.env.CLIENT_URL
  : process.env.CLIENT_URL || 'http://localhost:3000';

const clientUrl = rawClientUrl ? rawClientUrl.replace(/\/$/, '') : '';

const corsOptions = {
  origin: clientUrl || false,
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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
