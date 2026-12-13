
import { useEffect, useState } from "react";
import API from "../services/api";

function Dashboard() {
  const [readings, setReadings] = useState([]);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    reading_date: "",
    time_slot: "morning",
    value: "",
  });

  const [editingId, setEditingId] = useState(null);

  const [reportDate, setReportDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );

  const [dailyReport, setDailyReport] = useState(null);
  const [monthToDateReport, setMonthToDateReport] = useState(null);
  const [monthlyReport, setMonthlyReport] = useState(null);

  const fetchReadings = async () => {
    try {
      const response = await API.get("/readings");
      setReadings(response.data.readings || response.data);
    } catch (error) {
      setMessage("Unable to fetch readings");
    }
  };

  const fetchReports = async () => {
    try {
      const [daily, monthToDate, monthly] = await Promise.all([
        API.get(`/reports/daily?date=${reportDate}`),
        API.get(`/reports/month-to-date?date=${reportDate}`),
        API.get(`/reports/monthly?date=${reportDate}`),
      ]);

      setDailyReport(daily.data);
      setMonthToDateReport(monthToDate.data);
      setMonthlyReport(monthly.data);
    } catch (error) {
      setMessage("Unable to fetch reports");
    }
  };

  useEffect(() => {
    fetchReadings();
  }, []);

  useEffect(() => {
    fetchReports();
  }, [reportDate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const data = {
        ...formData,
        value: Number(formData.value),
      };

      if (editingId) {
        await API.put(`/readings/${editingId}`, data);
        setMessage("Reading updated successfully!");
      } else {
        await API.post("/readings", data);
        setMessage("Reading added successfully!");
      }

      setFormData({
        reading_date: "",
        time_slot: "morning",
        value: "",
      });

      setEditingId(null);
      fetchReadings();
      fetchReports();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Something went wrong"
      );
    }
  };

  const handleEdit = (reading) => {
    setEditingId(reading.id);
    setFormData({
      reading_date: String(reading.reading_date).slice(0, 10),
      time_slot: reading.time_slot,
      value: reading.value,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this reading?")) {
      return;
    }

    try {
      await API.delete(`/readings/${id}`);
      setMessage("Reading deleted successfully!");
      fetchReadings();
      fetchReports();
    } catch (error) {
      setMessage("Unable to delete reading");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const ReportCard = ({ title, report }) => (
    <div style={styles.reportCard}>
      <h3>{title}</h3>

      {report ? (
        <>
          <p>Highest: {report.summary.highest ?? "N/A"}</p>
          <p>Lowest: {report.summary.lowest ?? "N/A"}</p>
          <p>Average: {report.summary.average ?? "N/A"}</p>
          <p>Count: {report.summary.count}</p>
        </>
      ) : (
        <p>Loading report...</p>
      )}
    </div>
  );

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>Sweety - Glucose Tracker</h1>
        <button onClick={handleLogout}>Logout</button>
      </header>

      <form onSubmit={handleSubmit} style={styles.form}>
        <h2>{editingId ? "Edit Reading" : "Add Glucose Reading"}</h2>

        <label>Date</label>
        <input
          type="date"
          name="reading_date"
          value={formData.reading_date}
          onChange={handleChange}
          required
        />

        <label>Time Slot</label>
        <select
          name="time_slot"
          value={formData.time_slot}
          onChange={handleChange}
        >
          <option value="morning">Morning (Fasting)</option>
          <option value="after_breakfast">After Breakfast</option>
          <option value="after_lunch">After Lunch</option>
          <option value="after_dinner">After Dinner</option>
        </select>

        <label>Glucose Value (mg/dL)</label>
        <input
          type="number"
          name="value"
          min="40"
          max="600"
          step="1"
          value={formData.value}
          onChange={handleChange}
          required
        />

        <button type="submit">
          {editingId ? "Update Reading" : "Add Reading"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setFormData({
                reading_date: "",
                time_slot: "morning",
                value: "",
              });
            }}
          >
            Cancel Edit
          </button>
        )}

        {message && <p>{message}</p>}
      </form>

      <section style={styles.list}>
        <h2>Your Glucose Readings</h2>

        {readings.length === 0 ? (
          <p>No readings found. Add your first reading.</p>
        ) : (
          readings.map((reading) => (
            <div key={reading.id} style={styles.card}>
              <p>
                <strong>Date:</strong>{" "}
                {String(reading.reading_date).slice(0, 10)}
              </p>
              <p><strong>Slot:</strong> {reading.time_slot}</p>
              <p><strong>Value:</strong> {reading.value} mg/dL</p>
              <button onClick={() => handleEdit(reading)}>Edit</button>
              <button onClick={() => handleDelete(reading.id)}>Delete</button>
            </div>
          ))
        )}
      </section>

      <section style={styles.reports}>
        <h2>Glucose Reports</h2>

        <label>Select Report Date</label>
        <input
          type="date"
          value={reportDate}
          onChange={(e) => setReportDate(e.target.value)}
        />

        <ReportCard title="Daily Report" report={dailyReport} />
        <ReportCard title="Month-to-Date Report" report={monthToDateReport} />
        <ReportCard title="Previous Month Report" report={monthlyReport} />
      </section>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "900px",
    margin: "30px auto",
    padding: "20px",
    fontFamily: "Arial",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    padding: "20px",
    background: "#f4f7f6",
    borderRadius: "10px",
  },
  list: {
    marginTop: "30px",
  },
  card: {
    padding: "15px",
    marginBottom: "12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
  },
  reports: {
    marginTop: "35px",
    padding: "20px",
    background: "#f4f7f6",
    borderRadius: "10px",
  },
  reportCard: {
    padding: "15px",
    marginTop: "15px",
    background: "white",
    borderRadius: "8px",
    border: "1px solid #ddd",
  },
};

export default Dashboard;
