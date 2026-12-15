const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const errorHandler = require('./middlewares/errorHandler');
const router = require('./routes');

dotenv.config();
const app = express();
app.set('trust proxy', 1);

const clientUrl = (process.env.CLIENT_URL || 'http://localhost:3000').replace(
  /\/$/,
  ''
);

const corsOptions = {
  origin: clientUrl,
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api', router);
app.use(errorHandler);

module.exports = app;
