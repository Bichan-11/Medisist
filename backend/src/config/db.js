const mongoose = require("mongoose");

const connectDB = async (uri) => {
  const dbUri = uri || process.env.MONGODB_URI;
  await mongoose.connect(dbUri);
  console.log("MongoDB connected");
};

module.exports = connectDB;
