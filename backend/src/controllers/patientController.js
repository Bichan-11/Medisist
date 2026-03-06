const MedicalRecord = require("../models/MedicalRecord");
const User = require("../models/User");

/**
 * GET /api/patient/me
 * Return own profile + all medical records (sorted by date desc).
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    const records = await MedicalRecord.find({ patient: req.user._id })
      .populate("doctor")
      .sort({ createdAt: -1 });

    res.status(200).json({
      profile: {
        _id: user._id,
        phone: user.phone,
        name: user.name,
        age: user.age,
        gender: user.gender,
        address: user.address,
      },
      records,
    });
  } catch (err) {
    next(err);
  }
};
