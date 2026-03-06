const express = require("express");
const router = express.Router();
const labController = require("../controllers/labController");
const { auth, authorize } = require("../middleware/auth");

router.get("/tests", auth, authorize("LAB", "DOCTOR"), labController.getTests);
router.get(
  "/all-tests",
  auth,
  authorize("LAB", "DOCTOR"),
  labController.getAllTests,
);
router.patch(
  "/submit/:recordId",
  auth,
  authorize("LAB"),
  labController.submitResults,
);

module.exports = router;
