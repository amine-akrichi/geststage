const requireEnv = (key, fallback, allowEmpty = false) => {
  const value = process.env[key] ?? fallback;
  if (value === undefined || (!allowEmpty && value === '')) {
    throw new Error(`Missing env var: ${key}`);
  }
  return value;
};

const config = {
  port: Number(process.env.PORT ?? 4000),
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
  db: {
    host: requireEnv('DB_HOST'),
    port: Number(process.env.DB_PORT ?? 3306),
    user: requireEnv('DB_USER'),
    password: requireEnv('DB_PASSWORD', '', true),
    name: requireEnv('DB_NAME')
  },
  jwt: {
    accessSecret: requireEnv('JWT_ACCESS_SECRET'),
    refreshSecret: requireEnv('JWT_REFRESH_SECRET'),
    accessTtl: process.env.JWT_ACCESS_TTL ?? '15m',
    refreshTtl: process.env.JWT_REFRESH_TTL ?? '7d'
  }
};

module.exports = { config };
