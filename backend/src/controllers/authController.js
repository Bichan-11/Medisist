const jwt = require("jsonwebtoken");
const User = require("../models/User");

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

/**
 * POST /api/auth/register
 */
exports.register = async (req, res, next) => {
  try {
    const body = { ...req.body };
    const { phone, email, password, name, role, age, gender, address } = body;

    if (!phone || !password || !name || !email) {
      return res.status(400).json({
        success: false,
        message: "phone, password, email and name are required",
      });
    }

    const existing = await User.findOne({ phone });
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "Phone number already registered" });
    }

    if (role === "LAB" || role === "DOCTOR") {
      const excludedFields = ["age", "gender", "address"];
      excludedFields.forEach((el) => delete body[el]);
    } else if (role === "PATIENT") {
      if (!age || !gender || !address) {
        return res.status(409).json({
          success: false,
          message:
            "age, gender and address are required registration other than lab",
        });
      }
    }

    const user = await User.create({
      email,
      phone,
      password,
      name,
      role,
      age,
      gender,
      address,
    });

    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          _id: user._id,
          phone: user.phone,
          name: user.name,
          role: user.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const token = signToken(user._id);
    res.status(200).json({
      success: true,
      data: {
        token,
        user: {
          _id: user._id,
          phone: user.phone,
          name: user.name,
          role: user.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * Get current authenticated user's profile
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const token = signToken(user._id);
    res.status(200).json({
      success: true,
      data: {
        token,
        user: {
          _id: user._id,
          phone: user.phone,
          email: user.email,
          name: user.name,
          role: user.role,
          age: user.age,
          gender: user.gender,
          address: user.address,
          specialization: user.specialization,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
