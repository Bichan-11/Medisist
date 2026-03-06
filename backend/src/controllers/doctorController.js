const User = require("../models/User");
const TestCatalog = require("../models/TestCatalog");
const MedicalRecord = require("../models/MedicalRecord");

/**
 * Generate random prescription data
 */
const generateRandomPrescription = (medicine, note = "") => {
  // Generate dosage: 100 to 1000 with gaps of 50 (100, 150, 200, ..., 1000)
  const dosageOptions = [];
  for (let i = 100; i <= 1000; i += 50) {
    dosageOptions.push(i);
  }
  const dosage =
    dosageOptions[Math.floor(Math.random() * dosageOptions.length)];

  // Generate duration: 5 to 30 days (integer)
  const duration = Math.floor(Math.random() * (30 - 5 + 1)) + 5;

  // Generate timing
  const consumptionTimesPerDay = Math.floor(Math.random() * 3) + 1; // 1, 2, or 3
  const allTimes = ["morning", "day", "evening"];

  // Randomly select consumptionTimesPerDay number of times
  const shuffled = [...allTimes].sort(() => 0.5 - Math.random());
  const times = shuffled.slice(0, consumptionTimesPerDay);

  return {
    medicine,
    note,
    dosage,
    duration,
    timing: {
      consumptionTimesPerDay,
      times,
    },
  };
};

/**
 * GET /api/doctor/search-patient?phone=...
 */
exports.searchPatient = async (req, res, next) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "email query parameter is required" });
    }

    const patient = await User.findOne({ email, role: "PATIENT" });
    if (!patient) {
      return res
        .status(404)
        .json({ success: false, message: "Patient not found" });
    }

    res.status(200).json({
      success: true,
      data: {
        patient,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/tests/catalog
 * Return all test catalog documents.
 */
exports.getCatalog = async (req, res, next) => {
  try {
    const catalogs = await TestCatalog.find();
    res.status(200).json({ success: true, data: { catalogs } });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/doctor/patient-record
 * Input: { patientId, diagnosis, symptoms, prescription?, labTests?: [{ testCatalogId, selectedParams }] }
 * Note: prescription is only allowed when no lab tests are requested
 */
exports.createPatientRecord = async (req, res, next) => {
  try {
    const {
      patientId,
      diagnosis,
      symptoms,
      prescription,
      labTests, // Changed from testCatalogId, selectedParams
    } = req.body;

    if (!patientId || !diagnosis || !symptoms) {
      return res.status(400).json({
        success: false,
        message: "patientId, diagnosis, and symptoms are required",
      });
    }

    // Check if lab tests are requested
    const isLabTestRequested = labTests && labTests.length > 0;

    // Prescription is only allowed when no lab test is requested
    if (isLabTestRequested && prescription && prescription.length > 0) {
      return res.status(400).json({
        success: false,
        message:
          "Prescription cannot be provided when lab tests are requested. Choose either prescription or lab tests.",
      });
    }

    // Verify patient exists
    const patient = await User.findOne({ _id: patientId, role: "PATIENT" });
    if (!patient) {
      return res
        .status(404)
        .json({ success: false, message: "Patient not found" });
    }

    // Process prescriptions - generate random data for each medicine (only if no lab test)
    let processedPrescriptions = [];
    if (!isLabTestRequested && prescription && prescription.length > 0) {
      processedPrescriptions = prescription.map((presc) => {
        if (typeof presc === "string") {
          // If just a medicine name string, generate full prescription
          return generateRandomPrescription(presc);
        } else if (presc.medicine) {
          // If object with medicine, generate the rest
          return generateRandomPrescription(presc.medicine, presc.note || "");
        }
        return presc; // Keep as-is if already complete
      });
    }

    // Build record data
    const recordData = {
      patient: patientId,
      doctor: req.user._id,
      diagnosis,
      symptoms,
      prescription: processedPrescriptions,
    };

    // If lab tests are requested
    if (isLabTestRequested) {
      const processedLabRequests = [];

      for (const labTest of labTests) {
        const { testCatalogId, selectedParams } = labTest;

        if (!testCatalogId || !selectedParams || selectedParams.length === 0) {
          return res.status(400).json({
            success: false,
            message: "Each lab test must have testCatalogId and selectedParams",
          });
        }

        const catalog = await TestCatalog.findById(testCatalogId);
        if (!catalog) {
          return res.status(404).json({
            success: false,
            message: `Test catalog not found: ${testCatalogId}`,
          });
        }

        const results = catalog.parameters.map((param) => ({
          slug: param.slug,
          label: param.label,
          unit: param.unit || "",
          value: null,
          required: selectedParams.includes(param.slug),
        }));

        processedLabRequests.push({
          isRequired: true,
          status: "PENDING",
          testName: catalog.name,
          testCatalogId: catalog._id,
          results,
        });
      }

      recordData.labRequests = processedLabRequests;
    }

    const record = await MedicalRecord.create(recordData);
    res.status(201).json({ success: true, data: { record } });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/doctor/my-patients
 * Get all patients that the authenticated doctor has added for checkup
 */
exports.getMyPatients = async (req, res, next) => {
  try {
    // Find all medical records for this doctor and populate patient details
    const records = await MedicalRecord.find({ doctor: req.user._id })
      .populate("patient", "name phone email age gender address")
      .sort({ date: -1 });

    // Group by patient to avoid duplicates and get latest visit info
    const patientsMap = new Map();

    records.forEach((record) => {
      const patientId = record.patient._id.toString();
      if (!patientsMap.has(patientId)) {
        patientsMap.set(patientId, {
          patient: record.patient,
          visits: [],
        });
      }
      patientsMap.get(patientId).visits.push({
        _id: record._id,
        date: record.createdAt,
        diagnosis: record.diagnosis,
        symptoms: record.symptoms,
        labRequests: record.labRequests,
      });
    });

    const patients = Array.from(patientsMap.values());

    res.status(200).json({
      success: true,
      data: {
        patients,
        total: patients.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/doctor/my-patient/:id
 * Get specific patient details and all their medical records for the authenticated doctor
 */
exports.getMyPatientDetails = async (req, res, next) => {
  try {
    const { id: patientId } = req.params;

    // Verify the patient exists and is a patient role
    const patient = await User.findOne({ _id: patientId, role: "PATIENT" });
    if (!patient) {
      return res
        .status(404)
        .json({ success: false, message: "Patient not found" });
    }

    // Get all medical records for this patient where the authenticated doctor is the treating doctor
    const medicalRecords = await MedicalRecord.find({
      patient: patientId,
      doctor: req.user._id,
    })
      .populate("doctor", "name phone email")
      .sort({ date: -1 });

    // Check if the doctor has any records for this patient
    if (medicalRecords.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No medical records found for this patient",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        patient: {
          _id: patient._id,
          name: patient.name,
          phone: patient.phone,
          email: patient.email,
          age: patient.age,
          gender: patient.gender,
          address: patient.address,
        },
        medicalRecords,
        totalRecords: medicalRecords.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/doctor/patient-record/:id
 * Update an existing medical record (symptoms, diagnosis, add prescriptions, conclusion)
 */
exports.patchPatientRecord = async (req, res, next) => {
  try {
    const { id: recordId } = req.params;
    const { symptoms, diagnosis, prescriptions, conclusion } = req.body;

    // Find the medical record
    const record = await MedicalRecord.findById(recordId);
    if (!record) {
      return res
        .status(404)
        .json({ success: false, message: "Medical record not found" });
    }

    // Ensure the authenticated doctor is the one who created this record
    if (record.doctor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only update records you created",
      });
    }

    // Prepare update object
    const updateData = {};

    // Update symptoms if provided
    if (symptoms !== undefined) {
      updateData.symptoms = symptoms;
    }

    // Update diagnosis if provided
    if (diagnosis !== undefined) {
      updateData.diagnosis = diagnosis;
    }

    // Update conclusion if provided
    if (conclusion !== undefined) {
      updateData.conclusion = conclusion;
    }

    // Add prescriptions if provided (append to existing array)
    if (
      prescriptions &&
      Array.isArray(prescriptions) &&
      prescriptions.length > 0
    ) {
      // Process each prescription (generate random data if needed)
      const processedPrescriptions = prescriptions.map((presc) => {
        if (typeof presc === "string") {
          // If just a medicine name string, generate full prescription
          return generateRandomPrescription(presc);
        } else if (presc.medicine) {
          // If object with medicine, generate the rest
          return generateRandomPrescription(presc.medicine, presc.note || "");
        }
        return presc; // Keep as-is if already complete
      });

      // Append to existing prescriptions
      updateData.$push = { prescription: { $each: processedPrescriptions } };
    }

    // Update the record
    const updatedRecord = await MedicalRecord.findByIdAndUpdate(
      recordId,
      updateData,
      { returnDocument: "after", runValidators: true },
    );

    res.status(200).json({
      success: true,
      data: { record: updatedRecord },
    });
  } catch (err) {
    next(err);
  }
};
