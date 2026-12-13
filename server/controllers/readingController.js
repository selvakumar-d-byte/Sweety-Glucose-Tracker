
const pool = require("../config/db");

const allowedSlots = [
  "morning",
  "after_breakfast",
  "after_lunch",
  "after_dinner",
];

// ADD READING
const addReading = async (req, res) => {
  try {
    const { reading_date, time_slot, value } = req.body;

    // 1. Required fields validation
    if (!reading_date || !time_slot || value === undefined || value === null) {
      return res.status(400).json({
        message: "Date, time slot and value are required",
      });
    }

    // 2. Validate date format (YYYY-MM-DD)
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(reading_date) ||
      new Date(`${reading_date}T00:00:00.000Z`).toISOString().slice(0, 10) !== reading_date
    ) {
      return res.status(400).json({
        message: "Invalid date format. Use YYYY-MM-DD",
      });
    }

    // 3. Prevent future dates
    const today = new Date().toISOString().slice(0, 10);

    if (reading_date > today) {
      return res.status(400).json({
        message: "Future dates are not allowed",
      });
    }

    // 4. Validate time slot
    if (!allowedSlots.includes(time_slot)) {
      return res.status(400).json({
        message: "Invalid time slot",
      });
    }

    // 5. Validate glucose value
    if (!Number.isInteger(value) || value < 40 || value > 600) {
      return res.status(400).json({
        message: "Value must be a whole number between 40 and 600",
      });
    }

    // 6. Save reading for logged-in user
    const result = await pool.query(
      `INSERT INTO readings (user_id, reading_date, time_slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user.userId, reading_date, time_slot, value]
    );

    res.status(201).json({
      message: "Reading added successfully",
      reading: result.rows[0],
    });

  } catch (error) {
    // Duplicate slot on the same date
    if (error.code === "23505") {
      return res.status(409).json({
        message: "A reading already exists for this time slot and date",
      });
    }

    console.error("ADD READING ERROR:", error);

    res.status(500).json({
      message: "Failed to add reading",
    });
  }
};


// GET ALL READINGS
const getReadings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, reading_date, time_slot, value, created_at, updated_at
       FROM readings
       WHERE user_id = $1
       ORDER BY reading_date DESC, id DESC`,
      [req.user.userId]
    );

    res.status(200).json({
      message: "Readings fetched successfully",
      count: result.rows.length,
      readings: result.rows,
    });

  } catch (error) {
    console.error("GET READINGS ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch readings",
    });
  }
};


 // UPDATE READING
const updateReading = async (req, res) => {
  try {
    const { id } = req.params;
    const { reading_date, time_slot, value } = req.body;

    if (!reading_date || !time_slot || value === undefined || value === null) {
      return res.status(400).json({
        message: "Date, time slot and value are required",
      });
    }

    // Validate date
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(reading_date) ||
      new Date(`${reading_date}T00:00:00.000Z`).toISOString().slice(0, 10) !== reading_date
    ) {
      return res.status(400).json({
        message: "Invalid date format. Use YYYY-MM-DD",
      });
    }

    const today = new Date().toISOString().slice(0, 10);

    if (reading_date > today) {
      return res.status(400).json({
        message: "Future dates are not allowed",
      });
    }

    const allowedSlots = [
      "morning",
      "after_breakfast",
      "after_lunch",
      "after_dinner",
    ];

    if (!allowedSlots.includes(time_slot)) {
      return res.status(400).json({
        message: "Invalid time slot",
      });
    }

    if (!Number.isInteger(value) || value < 40 || value > 600) {
      return res.status(400).json({
        message: "Value must be a whole number between 40 and 600",
      });
    }

    const result = await pool.query(
      `UPDATE readings
       SET reading_date = $1,
           time_slot = $2,
           value = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [reading_date, time_slot, value, id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Reading not found",
      });
    }

    res.status(200).json({
      message: "Reading updated successfully",
      reading: result.rows[0],
    });

  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "A reading already exists for this time slot and date",
      });
    }

    console.error("UPDATE READING ERROR:", error);

    res.status(500).json({
      message: "Failed to update reading",
    });
  }
};


// DELETE READING
const deleteReading = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM readings
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Reading not found",
      });
    }

    res.status(200).json({
      message: "Reading deleted successfully",
      reading: result.rows[0],
    });

  } catch (error) {
    console.error("DELETE READING ERROR:", error);

    res.status(500).json({
      message: "Failed to delete reading",
    });
  }
};


module.exports = {
  addReading,
  getReadings,
  updateReading,
  deleteReading,
};