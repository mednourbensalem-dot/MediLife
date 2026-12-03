
const { MongoClient } = require("mongodb");

let client;
let database;

async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI is missing from .env");
    }

    client = new MongoClient(uri);

    await client.connect();

    database = client.db("medilife");

    await database.command({ ping: 1 });

    console.log("MongoDB connected successfully!");
    console.log("Database: medilife");

    return database;

  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
}

function getDB() {
  if (!database) {
    throw new Error("Database is not connected");
  }

  return database;
}

module.exports = { connectDB, getDB };
