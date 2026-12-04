
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const envPath = path.join(__dirname, '..', '.env');

if (!fs.existsSync(envPath)) {
  console.error('.env file not found!');
  process.exit(1);
}

const env = fs.readFileSync(envPath, 'utf8');

env.split('\n').forEach((line) => {
  const [key, ...values] = line.trim().split('=');
  if (key && values.length) {
    process.env[key.trim()] = values.join('=').trim();
  }
});

const client = new Client({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
});

async function checkDatabase() {
  try {
    await client.connect();
    console.log('PostgreSQL connection successful!');
    console.log(`Connected to database: ${process.env.DB_DATABASE}`);
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
}

checkDatabase();
