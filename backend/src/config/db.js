const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const DEFAULT_LOCAL = "mongodb://127.0.0.1:27017/doctor-lab-patient";

const connectDB = async () => {
  console.log("Connecting to MongoDB...");
  const dbUri =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    process.env.MONGODB_URL ||
    process.env.DATABASE_URL ||
    DEFAULT_LOCAL;

  if (!dbUri) {
    throw new Error(
      "MongoDB connection string is not set. Please set `MONGODB_URI` in your .env"
    );
  }

  try {
    await mongoose.connect(dbUri);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("Failed to connect to MongoDB with URI:", dbUri);
    throw err;
  }
};

module.exports = connectDB;
