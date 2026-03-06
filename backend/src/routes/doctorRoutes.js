const express = require("express");
const router = express.Router();
const doctorController = require("../controllers/doctorController");
const { auth, authorize } = require("../middleware/auth");

router.get(
  "/search-patient",
  auth,
  authorize("DOCTOR"),
  doctorController.searchPatient,
);
router.post(
  "/patient-record",
  auth,
  authorize("DOCTOR"),
  doctorController.createPatientRecord,
);

router.get(
  "/my-patients",
  auth,
  authorize("DOCTOR"),
  doctorController.getMyPatients,
);

router
  .route("/my-patient/:id")
  .get(auth, authorize("DOCTOR"), doctorController.getMyPatientDetails)
  .patch(auth, authorize("DOCTOR"), doctorController.patchPatientRecord);

module.exports = router;
