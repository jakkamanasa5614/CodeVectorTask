const express = require("express");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

// Home route
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

// Products route with category filter and pagination
app.get("/products", async (req, res) => {
  try {
    const category = req.query.category;
    const limit = parseInt(req.query.limit) || 20;
    const cursor = req.query.cursor;

    let query = "";
    let values = [];

    if (category && cursor) {
      query = `
        SELECT *
        FROM products
        WHERE category = $1
        AND id < $2
        ORDER BY id DESC
        LIMIT $3
      `;
      values = [category, cursor, limit];
    } else if (category) {
      query = `
        SELECT *
        FROM products
        WHERE category = $1
        ORDER BY id DESC
        LIMIT $2
      `;
      values = [category, limit];
    } else if (cursor) {
      query = `
        SELECT *
        FROM products
        WHERE id < $1
        ORDER BY id DESC
        LIMIT $2
      `;
      values = [cursor, limit];
    } else {
      query = `
        SELECT *
        FROM products
        ORDER BY id DESC
        LIMIT $1
      `;
      values = [limit];
    }

    const result = await pool.query(query, values);

    let nextCursor = null;

    if (result.rows.length > 0) {
      nextCursor = result.rows[result.rows.length - 1].id;
    }

    res.json({
      products: result.rows,
      nextCursor: nextCursor,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});