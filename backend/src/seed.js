/**
 * Seed script — populates TestCatalog with sample data.
 * Run: node src/seed.js
 */
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const TestCatalog = require("./models/TestCatalog");

const seedData = [
  {
    name: "Blood Test",
    category: "Blood",
    parameters: [
      { slug: "hb", label: "Haemoglobin", unit: "g/dL", refRange: "13.5-17.5" },
      {
        slug: "rbc",
        label: "Red Blood Cells",
        unit: "million/µL",
        refRange: "4.7-6.1",
      },
      {
        slug: "wbc",
        label: "White Blood Cells",
        unit: "cells/µL",
        refRange: "4500-11000",
      },
      {
        slug: "platelet",
        label: "Platelet Count",
        unit: "lakh/µL",
        refRange: "1.5-4.0",
      },
    ],
  },
  {
    name: "Urine Test",
    category: "Urine",
    parameters: [
      { slug: "ph", label: "pH Level", unit: "", refRange: "4.5-8.0" },
      { slug: "protein", label: "Protein", unit: "mg/dL", refRange: "0-14" },
      { slug: "glucose", label: "Glucose", unit: "mg/dL", refRange: "0-15" },
      {
        slug: "specific_gravity",
        label: "Specific Gravity",
        unit: "",
        refRange: "1.005-1.030",
      },
    ],
  },
  {
    name: "Liver Function Test",
    category: "Blood",
    parameters: [
      {
        slug: "bilirubin",
        label: "Total Bilirubin",
        unit: "mg/dL",
        refRange: "0.1-1.2",
      },
      { slug: "sgpt", label: "SGPT (ALT)", unit: "U/L", refRange: "7-56" },
      { slug: "sgot", label: "SGOT (AST)", unit: "U/L", refRange: "10-40" },
    ],
  },
];

const seed = async () => {
  try {
    await connectDB();
    await TestCatalog.deleteMany({});
    const inserted = await TestCatalog.insertMany(seedData);
    console.log(`Seeded ${inserted.length} test catalogs`);
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err);
    process.exit(1);
  }
};

seed();
