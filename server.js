const express = require("express");
const { v4: uuidv4 } = require("uuid");
const db = require("./db");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome BuyerForeSight API");
});

app.get("/users", (req, res) => {
  let { search, sort, order } = req.query;

  let query = "SELECT * FROM users";
  let params = [];

  if (search) {
    query += " WHERE name LIKE ?";
    params.push(`%${search}%`);
  }

  if (sort) {
    query += ` ORDER BY ${sort} ${order === "desc" ? "DESC" : "ASC"}`;
  }

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get("/users/:id", (req, res) => {
  db.get("SELECT * FROM users WHERE id = ?", [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ message: "User not found" });

    res.json(row);
  });
});

app.post("/users", (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: "Name and Email required" });
  }

  const id = uuidv4();

  db.run(
    "INSERT INTO users (id, name, email) VALUES (?, ?, ?)",
    [id, name, email],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      res.status(201).json({ id, name, email });
    },
  );
});

app.put("/users/:id", (req, res) => {
  const { name, email } = req.body;

  db.run(
    "UPDATE users SET name = ?, email = ? WHERE id = ?",
    [name, email, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      if (this.changes === 0)
        return res.status(404).json({ message: "User not found" });

      res.json({ id: req.params.id, name, email });
    },
  );
});

app.delete("/users/:id", (req, res) => {
  db.run("DELETE FROM users WHERE id = ?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });

    if (this.changes === 0)
      return res.status(404).json({ message: "User not found" });

    res.json({ message: "User deleted" });
  });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
