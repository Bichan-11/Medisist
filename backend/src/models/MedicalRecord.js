const mongoose = require("mongoose");

const MedicalRecordSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Clinical Data
    symptoms: { type: String, trim: true },
    diagnosis: String,
    prescription: [
      {
        medicine: String,
        note: String,
        dosage: { type: Number, min: 100, max: 1000 },
        duration: { type: Number, min: 5, max: 30 },
        timing: {
          consumptionTimesPerDay: { type: Number, enum: [1, 2, 3] },
          times: [
            {
              type: String,
              enum: ["morning", "day", "evening"],
            },
          ],
        },
      },
    ],
    conclusion: { type: String },

    // Lab Workflow - Array to support multiple tests
    labRequests: [
      {
        isRequired: { type: Boolean, default: true },
        status: {
          type: String,
          enum: ["PENDING", "COMPLETED"],
          default: "PENDING",
        },
        testName: String,
        testCatalogId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "TestCatalog",
        },

        // Dynamic Results Array
        results: [
          {
            slug: String,
            label: String,
            unit: String,
            value: String,
            required: Boolean,
          },
        ],

        labTechnician: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        completedAt: Date,
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("MedicalRecord", MedicalRecordSchema);
