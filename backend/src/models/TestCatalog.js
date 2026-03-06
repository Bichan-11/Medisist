const mongoose = require("mongoose");

const TestCatalogSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, enum: ["Blood", "Urine", "General"] },

  // Available parameters for this test type
  parameters: [
    {
      slug: { type: String, required: true },
      label: { type: String, required: true },
      unit: String,
      refRange: String,
    },
  ],
});

module.exports = mongoose.model("TestCatalog", TestCatalogSchema);
