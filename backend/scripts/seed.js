
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const envPath = path.join(__dirname, '..', '.env');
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

const products = [
  ['Vanilla Bean Candle', 'A creamy, comforting vanilla-scented candle for a cozy atmosphere.', 1800, 'vanilla', 'https://example.com/images/vanilla-bean.jpg'],
  ['Lavender Calm Candle', 'A soothing lavender candle designed for a relaxing evening.', 1950, 'floral', 'https://example.com/images/lavender-calm.jpg'],
  ['Rose Garden Candle', 'A soft floral fragrance inspired by fresh roses.', 1900, 'floral', 'https://example.com/images/rose-garden.jpg'],
  ['Citrus Sunrise Candle', 'A bright blend of citrus notes that refreshes your space.', 1700, 'citrus', 'https://example.com/images/citrus-sunrise.jpg'],
  ['Sandalwood & Amber Candle', 'A warm woody fragrance with rich amber undertones.', 2200, 'woody', 'https://example.com/images/sandalwood-amber.jpg'],
  ['Ocean Breeze Candle', 'A clean, fresh scent reminiscent of a cool ocean breeze.', 1850, 'fresh', 'https://example.com/images/ocean-breeze.jpg'],
  ['Cinnamon Spice Candle', 'A warm spicy candle perfect for autumn and cozy nights.', 1750, 'spicy', 'https://example.com/images/cinnamon-spice.jpg'],
  ['Coffee House Candle', 'A rich roasted coffee aroma for coffee lovers.', 2000, 'coffee', 'https://example.com/images/coffee-house.jpg'],
];

async function seed() {
  try {
    await client.connect();

    for (const product of products) {
      await client.query(
        `INSERT INTO products (name, "desc", price, tag, img)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (name) DO NOTHING`,
        product,
      );
    }

    console.log('Candle products seeded successfully!');

    const result = await client.query(
      'SELECT id, name, price, tag FROM products ORDER BY id',
    );

    console.table(result.rows);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
}

seed();
