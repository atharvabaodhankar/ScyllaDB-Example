const express = require("express");
const cassandra = require("cassandra-driver");

const app = express();
app.use(express.json()); // allows JSON body

// connect to ScyllaDB
const client = new cassandra.Client({
  contactPoints: ["scylla"],
  localDataCenter: "datacenter1",
  keyspace: "demo"
});


// create table if not exists
async function initDB(retries = 10) {
  try {
    await client.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT
      )
    `);
    console.log("Connected to ScyllaDB");
  } catch (err) {
    console.log("ScyllaDB not ready, retrying...", retries);
    if (retries === 0) {
      throw err;
    }
    await new Promise(res => setTimeout(res, 5000)); // wait 5 sec
    return initDB(retries - 1);
  }
}


initDB();

// route: add user
app.post("/add-user", async (req, res) => {
  try {
    const { id, name } = req.body;

    if (!id || !name) {
      return res.status(400).json({
        error: "id and name are required"
      });
    }

    await client.execute(
      "INSERT INTO users (id, name) VALUES (?, ?)",
      [id, name],
      { prepare: true }
    );

    res.json({ message: "User added successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Internal server error"
    });
  }
});


// route: get users
app.get("/users", async (req, res) => {
  const result = await client.execute("SELECT * FROM users");
  res.json(result.rows);
});

app.listen(3000, () => {
  console.log("API running on http://localhost:3000");
});
