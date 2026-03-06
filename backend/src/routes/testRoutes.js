const express = require("express");
const router = express.Router();
const doctorController = require("../controllers/doctorController");
const { auth, authorize } = require("../middleware/auth");

router.get(
  "/catalog",
  /* auth, authorize("DOCTOR"), */ doctorController.getCatalog,
);

module.exports = router;
