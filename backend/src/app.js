const express = require("express");
const cors = require("cors");
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const patientRoutes = require("./routes/patientRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const testRoutes = require("./routes/testRoutes");
const labRoutes = require("./routes/labRoutes");
const chatllmRoutes = require("./routes/chatllmRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/doctor", doctorRoutes);
app.use("/api/tests", testRoutes);
app.use("/api/lab", labRoutes);
app.use("/api/chatllm", chatllmRoutes);

// Error handler
app.use(errorHandler);

module.exports = app;
