const express = require("express");
const router = express.Router();
const patientController = require("../controllers/patientController");
const { auth, authorize } = require("../middleware/auth");

router.get("/me", auth, authorize("PATIENT"), patientController.getMe);

module.exports = router;
