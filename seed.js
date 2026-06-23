const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

const categories = [
  "Electronics",
  "Books",
  "Clothing",
  "Sports",
  "Furniture",
];

async function seedProducts() {
  try {
    const values = [];

    for (let i = 1; i <= 200000; i++) {
      const category =
        categories[Math.floor(Math.random() * categories.length)];

      const price = Math.floor(Math.random() * 10000) + 100;

      values.push(
        `('Product ${i}', '${category}', ${price}, NOW(), NOW())`
      );
    }

    const query = `
      INSERT INTO products
      (name, category, price, created_at, updated_at)
      VALUES ${values.join(",")}
    `;

    await pool.query(query);

    console.log("200000 products inserted successfully!");

    await pool.end();
  } catch (error) {
    console.error(error);
  }
}

seedProducts();