const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema({
  phone: { type: String, required: true },
  email: { type: String, required: [true, "Email is required"], unique: true },
  password: { type: String, required: true, select: false },
  role: {
    type: String,
    enum: ["PATIENT", "DOCTOR", "LAB"],
    default: "PATIENT",
  },

  // Profile Data
  name: { type: String, required: true },
  age: Number,
  gender: { type: String, enum: ["M", "F", "O"] },
  address: String,
  createdAt: { type: Date, default: Date.now },
  specialization: { type: String },
});

// Hash password before saving
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Compare password method
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", UserSchema);
