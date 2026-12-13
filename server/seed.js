
require("dotenv").config();

const bcrypt = require("bcrypt");
const pool = require("./config/db");

async function seedDatabase() {
  try {
    // Create demo user password hash
    const passwordHash = await bcrypt.hash("Sweety@123", 10);

    // Insert demo user
    const userResult = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email)
       DO UPDATE SET password_hash = EXCLUDED.password_hash
       RETURNING id`,
      ["Sweety Demo", "demo@sweety.com", passwordHash]
    );

    const userId = userResult.rows[0].id;

    // Sample glucose readings
    const readings = [
      ["2026-11-15", "morning", 110],
      ["2026-11-15", "after_breakfast", 145],
      ["2026-11-20", "morning", 105],
      ["2026-12-10", "morning", 115],
      ["2026-12-10", "after_lunch", 150],
      ["2026-12-13", "morning", 108],
    ];

    for (const reading of readings) {
      await pool.query(
        `INSERT INTO readings (user_id, reading_date, time_slot, value)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, reading_date, time_slot)
         DO NOTHING`,
        [userId, ...reading]
      );
    }

    console.log("Demo user and readings created successfully!");
    console.log("Email: demo@sweety.com");
    console.log("Password: Sweety@123");
  } catch (error) {
    console.error("Seed error:", error.message);
  } finally {
    await pool.end();
  }
}

seedDatabase();
