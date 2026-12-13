
const pool = require("../config/db");

// Validate date format
const isValidDate = (date) => {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date;
};

// Reusable report function
const generateReport = async (userId, startDate, endDate) => {
  // Get summary
  const summaryResult = await pool.query(
    `SELECT
       MAX(value) AS highest,
       MIN(value) AS lowest,
       ROUND(AVG(value)::numeric, 1) AS average,
       COUNT(*) AS count
     FROM readings
     WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3`,
    [userId, startDate, endDate]
  );

  // Get individual readings
  const readingsResult = await pool.query(
    `SELECT id, reading_date, time_slot, value
     FROM readings
     WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date ASC, id ASC`,
    [userId, startDate, endDate]
  );

  const summary = summaryResult.rows[0];

  return {
    period: {
      from: startDate,
      to: endDate,
    },
    summary: {
      highest: summary.highest === null ? null : Number(summary.highest),
      lowest: summary.lowest === null ? null : Number(summary.lowest),
      average: summary.average === null ? null : Number(summary.average),
      count: Number(summary.count),
    },
    readings: readingsResult.rows,
  };
};

// DAILY REPORT
const getDailyReport = async (req, res) => {
  try {
    const { date } = req.query;

    if (!isValidDate(date)) {
      return res.status(400).json({
        message: "Valid date is required. Use YYYY-MM-DD",
      });
    }

    const report = await generateReport(
      req.user.userId,
      date,
      date
    );

    res.status(200).json({
      message: "Daily report fetched successfully",
      ...report,
    });

  } catch (error) {
    console.error("DAILY REPORT ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch daily report",
    });
  }
};

// MONTH-TO-DATE REPORT
const getMonthToDateReport = async (req, res) => {
  try {
    const { date } = req.query;

    if (!isValidDate(date)) {
      return res.status(400).json({
        message: "Valid date is required. Use YYYY-MM-DD",
      });
    }

    const selectedDate = new Date(`${date}T00:00:00.000Z`);

    const startDate = new Date(
      Date.UTC(
        selectedDate.getUTCFullYear(),
        selectedDate.getUTCMonth(),
        1
      )
    ).toISOString().slice(0, 10);

    const report = await generateReport(
      req.user.userId,
      startDate,
      date
    );

    res.status(200).json({
      message: "Month-to-date report fetched successfully",
      ...report,
    });

  } catch (error) {
    console.error("MTD REPORT ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch month-to-date report",
    });
  }
};

// PREVIOUS MONTH REPORT
const getMonthlyReport = async (req, res) => {
  try {
    const { date } = req.query;

    if (!isValidDate(date)) {
      return res.status(400).json({
        message: "Valid date is required. Use YYYY-MM-DD",
      });
    }

    const selectedDate = new Date(`${date}T00:00:00.000Z`);

    const year = selectedDate.getUTCFullYear();
    const month = selectedDate.getUTCMonth();

    // First day of previous month
    const startDate = new Date(
      Date.UTC(year, month - 1, 1)
    ).toISOString().slice(0, 10);

    // Last day of previous month
    const endDate = new Date(
      Date.UTC(year, month, 0)
    ).toISOString().slice(0, 10);

    const report = await generateReport(
      req.user.userId,
      startDate,
      endDate
    );

    res.status(200).json({
      message: "Monthly report fetched successfully",
      ...report,
    });

  } catch (error) {
    console.error("MONTHLY REPORT ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch monthly report",
    });
  }
};

module.exports = {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
};
