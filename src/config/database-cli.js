const env = require('./env');

function buildConfig() {
  if (env.DATABASE_URL) {
    return {
      url: env.DATABASE_URL,
      dialect: env.DB_DIALECT || 'postgres',
      logging: false,
      dialectOptions: env.DB_SSL === 'true'
        ? { ssl: { require: true, rejectUnauthorized: false } }
        : {},
    };
  }
  return {
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    host: env.DB_HOST,
    port: env.DB_PORT,
    dialect: env.DB_DIALECT || 'postgres',
    logging: false,
  };
}

const config = buildConfig();

module.exports = {
  development: config,
  test: config,
  production: config,
};