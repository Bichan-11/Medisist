const express = require("express");
const { auth, authorize } = require("../middleware/auth");
const { chat } = require("../controllers/chatllmController");

const router = express.Router();

// POST /api/chatllm  — requires auth token
router.post("/", auth, authorize("PATIENT"), chat);

module.exports = router;
