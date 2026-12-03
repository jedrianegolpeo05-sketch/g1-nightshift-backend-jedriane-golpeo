const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const routes = require('./routes');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');

const app = express();

const allowedOrigins = (env.CORS_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(helmet());

if (env.nodeEnv !== 'test') app.use(morgan('dev'));
app.use(express.json());

app.use('/api/v1', routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;