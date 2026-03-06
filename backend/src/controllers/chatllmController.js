const MedicalRecord = require("../models/MedicalRecord");
const User = require("../models/User");

const GEMINI_CHAT_URL =
  process.env.GEMINI_CHAT_URL || "http://localhost:3000/api/chat";

/**
 * POST /api/chatllm
 * Flutter sends: { message } + Bearer token
 * Backend fetches medical report, forwards to gemini-chat microservice.
 */
exports.chat = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Message cannot be empty" });
    }

    const userId = req.user._id;

    // Fetch patient profile
    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Fetch medical records
    const records = await MedicalRecord.find({ patient: userId })
      .populate("doctor")
      .sort({ createdAt: -1 });

    // Build medical report payload
    const medicalReport = {
      profile: {
        _id: user._id,
        phone: user.phone,
        name: user.name,
        age: user.age,
        gender: user.gender,
        address: user.address,
      },
      records,
    };

    // Forward to gemini-chat microservice
    const response = await fetch(GEMINI_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: userId.toString(),
        message,
        medicalReport,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message: data.message || "LLM service error",
      });
    }
    return res.status(200).json({
      success: true,
      message: data.message,
      chatId: data.chatId,
    });
  } catch (err) {
    next(err);
  }
};
