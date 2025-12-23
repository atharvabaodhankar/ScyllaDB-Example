const cassandra = require("cassandra-driver");

// connect to ScyllaDB
const client = new cassandra.Client({
  contactPoints: ["127.0.0.1"],
  localDataCenter: "datacenter1"
});

async function run() {
  // create keyspace
  await client.execute(`
    CREATE KEYSPACE IF NOT EXISTS demo
    WITH replication = {
      'class': 'SimpleStrategy',
      'replication_factor': 1
    }
  `);

  await client.execute(`USE demo`);

  // create table
  await client.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT
    )
  `);

  // insert data
  await client.execute(
    "INSERT INTO users (id, name) VALUES (?, ?)",
    ["1", "Atharva"],
    { prepare: true }
  );

  // read data
  const result = await client.execute("SELECT * FROM users");

  console.log(result.rows);

  await client.shutdown();
}

run();
