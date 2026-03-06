const MedicalRecord = require("../models/MedicalRecord");

/**
 * GET /api/lab/tests?status=pending|completed
 * Find MedicalRecords where any labRequest.status matches the query param. Populate patient name.
 */
exports.getTests = async (req, res, next) => {
  try {
    const { status = "PENDING" } = req.query;
    const statusUpper = status.toUpperCase();

    if (!["PENDING", "COMPLETED"].includes(statusUpper)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Use 'pending' or 'completed'",
      });
    }

    const records = await MedicalRecord.find({
      "labRequests.status": statusUpper,
      "labRequests.isRequired": true,
    })
      .populate("patient", "name phone age gender")
      .populate("doctor", "name")
      .sort({ date: -1 });

    // Transform the response to include labRequests array
    const transformedRecords = records.map((record) => ({
      _id: record._id,
      patient: record.patient,
      doctor: record.doctor,
      diagnosis: record.diagnosis,
      symptoms: record.symptoms,
      date: record.date,
      labRequests: record.labRequests.filter(
        (req) => req.status === statusUpper && req.isRequired,
      ),
    }));

    res.status(200).json(transformedRecords);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/lab/all-tests
 * Find all MedicalRecords with labRequests (both pending and completed). Populate patient name.
 */
exports.getAllTests = async (req, res, next) => {
  try {
    const records = await MedicalRecord.find({
      "labRequests.isRequired": true,
      labRequests: { $exists: true, $ne: [] },
    })
      .populate("patient", "name phone age gender")
      .populate("doctor", "name")
      .sort({ date: -1 });

    // Transform the response to include all labRequests
    const transformedRecords = records.map((record) => ({
      _id: record._id,
      patient: record.patient,
      doctor: record.doctor,
      diagnosis: record.diagnosis,
      symptoms: record.symptoms,
      date: record.date,
      labRequests: record.labRequests.filter((req) => req.isRequired),
    }));

    res.status(200).json(transformedRecords);
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/lab/submit/:recordId
 * Input: { labRequests: [{ _id, results: [{ _id, value }] }] }
 * Updates all provided lab requests to COMPLETED and sets result values
 */
exports.submitResults = async (req, res, next) => {
  try {
    const { recordId } = req.params;
    const { labRequests } = req.body;

    if (!labRequests || !Array.isArray(labRequests)) {
      return res
        .status(400)
        .json({ success: false, message: "labRequests array is required" });
    }

    const record = await MedicalRecord.findById(recordId);
    if (!record) {
      return res
        .status(404)
        .json({ success: false, message: "Record not found" });
    }

    // Process each lab request
    for (const labReq of labRequests) {
      const { _id: labRequestId, results } = labReq;

      // Find the lab request in the record
      const labRequest = record.labRequests.id(labRequestId);
      if (!labRequest) {
        return res.status(404).json({
          success: false,
          message: `Lab request ${labRequestId} not found`,
        });
      }

      if (!labRequest.isRequired) {
        return res.status(400).json({
          success: false,
          message: `Lab request ${labRequestId} is not required`,
        });
      }

      if (labRequest.status === "COMPLETED") {
        return res.status(400).json({
          success: false,
          message: `Lab request ${labRequestId} is already completed`,
        });
      }

      // Update result values
      if (results && Array.isArray(results)) {
        for (const resItem of results) {
          const { _id: resultId, value } = resItem;
          const result = labRequest.results.id(resultId);
          if (result && result.required) {
            result.value = String(value);
          }
        }
      }

      // Mark as completed
      labRequest.status = "COMPLETED";
      labRequest.labTechnician = req.user._id;
      labRequest.completedAt = new Date();
    }

    await record.save();

    res.status(200).json({
      success: true,
      message: "Lab results submitted successfully",
      data: { labRequests: record.labRequests },
    });
  } catch (err) {
    next(err);
  }
};
