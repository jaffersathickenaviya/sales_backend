
import express from "express";
import cors from "cors";
import pkg from "pg";
import dotenv from "dotenv";
const { Pool } = pkg;

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Start a session
app.post("/session/start", async (req, res) => {
  const { user_name } = req.body;
  const result = await pool.query(
    "INSERT INTO sessions (user_name) VALUES ($1) RETURNING *",
    [user_name]
  );
  res.json(result.rows[0]);
});

// End a session
app.post("/session/end", async (req, res) => {
  const { session_id } = req.body;
  await pool.query(
    "UPDATE sessions SET ended_at = NOW() WHERE id = $1",
    [session_id]
  );
  res.json({ success: true });
});

// Add location
app.post("/location", async (req, res) => {
  const { session_id, latitude, longitude } = req.body;
  await pool.query(
    "INSERT INTO locations (session_id, latitude, longitude) VALUES ($1, $2, $3)",
    [session_id, latitude, longitude]
  );
  res.json({ success: true });
});

// Get all locations for a session (for dashboard)
app.get("/session/:id/locations", async (req, res) => {
  const { id } = req.params;
  const result = await pool.query(
    "SELECT * FROM locations WHERE session_id = $1 ORDER BY recorded_at ASC",
    [id]
  );
  res.json(result.rows);
});

app.listen(4000, () => console.log("Server running on http://localhost:4000"));

