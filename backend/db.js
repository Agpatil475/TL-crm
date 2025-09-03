// backend/db.js
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new pg.Pool({
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  host: process.env.PG_HOST,
  port: process.env.PG_PORT,
  database: process.env.PG_DATABASE,
});

pool.on("connect", async () => {
  // Make connect handler async
  console.log(
    `✅ Database connected: ${process.env.PG_DATABASE} on ${process.env.PG_HOST}:${process.env.PG_PORT}`
  );

  // --- ADD THIS BLOCK FOR DIAGNOSIS ---
  try {
    const res = await pool.query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_schema = 'public' -- Assuming your table is in the public schema
        AND table_name = 'google_oauth_tokens'
        AND column_name = 'expiry';
    `);
    if (res.rows.length > 0) {
      console.log(
        `DIAGNOSIS: Schema for google_oauth_tokens.expiry: ${res.rows[0].data_type}`
      );
    } else {
      console.log(
        `DIAGNOSIS: 'expiry' column not found in google_oauth_tokens table.`
      );
    }
  } catch (err) {
    console.error(
      "DIAGNOSIS ERROR: Could not fetch column info for expiry",
      err
    );
  }
  // --- END DIAGNOSIS BLOCK ---
});

pool.on("error", (err) => {
  console.error("❌ Unexpected error on idle client", err);
  process.exit(-1);
});

export default pool;
