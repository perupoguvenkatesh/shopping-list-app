const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(
  cors({      
    origin: "*",
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    // optionsSuccessStatus: 200 
          
  })
)

const dbPath = path.join(__dirname, "shopping-list.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Error opening database:", err.message);
  } else {
    console.log("Connected to SQLite database.");
    db.run(`
      CREATE TABLE IF NOT EXISTS items (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        quantity TEXT,
        category TEXT
      )
    `);
  }
});
app.post("/api/items", (req, res) => {
  const { name, quantity, category } = req.body;
  const id = uuidv4();

  if (!name) {
    return res.status(400).json({ error: "Item name is required" });
  }

  db.run(
    "INSERT INTO items (id, name, quantity, category) VALUES (?, ?, ?, ?)",
    [id, name, quantity, category],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ id, name, quantity, category });
    }
  );
});
app.get("/api/items", (req, res) => {
  db.all("SELECT * FROM items", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});
app.put("/api/items/:id", (req, res) => {
  const { id } = req.params;
  const { name, quantity, category } = req.body;

  db.run(
    "UPDATE items SET name = ?, quantity = ?, category = ? WHERE id = ?",
    [name, quantity, category, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json({ id, name, quantity, category });
    }
  );
});
app.delete("/api/items/:id", (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM items WHERE id = ?", [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Item not found" });
    }
    res.json({ message: "Item deleted", id });
  });
});
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});