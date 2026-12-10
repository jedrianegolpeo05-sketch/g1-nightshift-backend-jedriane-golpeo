require('dotenv').config();

if (!process.env.DATABASE_URL) {
  process.env.DB_HOST = process.env.DB_HOST || '127.0.0.1';
  process.env.DB_PORT = process.env.DB_PORT || '5432';
  process.env.DB_NAME = process.env.DB_NAME || 'nightshift_db';
  process.env.DB_USER = process.env.DB_USER || 'postgres';
  process.env.DB_PASSWORD = process.env.DB_PASSWORD || 'postgres';
}

process.env.DB_DIALECT = process.env.DB_DIALECT || 'postgres';
process.env.HUB_API_KEY = process.env.HUB_API_KEY || 'dev-hub-key';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
process.env.CORS_ORIGINS = process.env.CORS_ORIGINS || 'http://localhost:5173';
process.env.PORT = process.env.PORT || '3001';
process.env.NODE_ENV = process.env.NODE_ENV || 'development';
process.env.BCRYPT_ROUNDS = process.env.BCRYPT_ROUNDS || '10';
process.env.DB_SSL = process.env.DB_SSL || 'false';

// When running tests, use a separate database so tests never wipe dev data
if (process.env.NODE_ENV === 'test' && process.env.DB_NAME && !process.env.DB_NAME.endsWith('_test')) {
  process.env.DB_NAME = `${process.env.DB_NAME}_test`;
}

module.exports = {
  ...process.env,
  corsOrigins: (process.env.CORS_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean),
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN,
  },
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS),
};