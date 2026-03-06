import { apiError } from "../utils/apiError.js";
import { catchAsyncError } from "../utils/catchAsyncError.js";
import { Context } from "../models/ContextModel.js";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./.env" });

const BASE_URL = process.env.BASE_URL;
const DEFAULT_MODEL = "gemini-3-flash-preview";
const MAX_RAW_MESSAGES = 10;

/**
 * Format medical report JSON into a readable string for the LLM
 */
const formatMedicalReport = (report) => {
  if (!report) return "";

  const { profile, records } = report;
  let text = "";

  if (profile) {
    text += `Patient: ${profile.name}, Age: ${profile.age}, Gender: ${profile.gender}, Address: ${profile.address}\n\n`;
  }

  if (!records || records.length === 0) {
    text += "No medical records available.\n";
    return text;
  }

  text += `Medical Records (${records.length} total):\n`;

  records.forEach((rec, i) => {
    text += `\n--- Record ${i + 1} (${new Date(rec.createdAt).toLocaleDateString()}) ---\n`;
    text += `Doctor: ${rec.doctor?.name || "N/A"}\n`;
    if (rec.symptoms) text += `Symptoms: ${rec.symptoms}\n`;
    if (rec.diagnosis) text += `Diagnosis: ${rec.diagnosis}\n`;
    if (rec.conclusion) text += `Conclusion: ${rec.conclusion}\n`;

    if (rec.prescription && rec.prescription.length > 0) {
      text += `Prescription:\n`;
      rec.prescription.forEach((p) => {
        text += `  - ${p.medicine}: ${p.dosage}mg for ${p.duration} days, ${p.timing?.consumptionTimesPerDay}x/day (${p.timing?.times?.join(", ") || ""})${p.note ? " Note: " + p.note : ""}\n`;
      });
    }

    if (rec.labRequests && rec.labRequests.length > 0) {
      text += `Lab Tests:\n`;
      rec.labRequests.forEach((lab) => {
        text += `  ${lab.testName} [${lab.status}]:\n`;
        lab.results.forEach((r) => {
          const val =
            r.value !== null && r.value !== undefined ? r.value : "pending";
          text += `    ${r.label}: ${val}${r.unit ? " " + r.unit : ""}\n`;
        });
      });
    }
  });

  return text;
};

/**
 * Low-level Gemini REST call
 */
const callGemini = async (model, payload) => {
  const res = await fetch(`${BASE_URL}/${model}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GEMINI_API_KEY,
    },
    body: JSON.stringify(payload),
  });
  return res;
};

/**
 * Convert stored context → Gemini contents
 * memory is injected as a user message
 */
const buildGeminiHistory = (context) =>
  context.map((msg) => ({
    role: msg.role === "model" ? "model" : "user",
    parts: [
      {
        text:
          msg.role === "memory"
            ? `Conversation summary: ${msg.content}`
            : msg.content,
      },
    ],
  }));

/**
 * GET /:userId
 */
export const getAllChatsOfUser = catchAsyncError(async (req, res) => {
  const { userId } = req.params;
  const chat = await Context.findOne({ userId });
  res.status(200).json({
    success: true,
    data: chat || { context: [] },
  });
});

/**
 * GET /chat/:id
 */
export const getSpecificChat = catchAsyncError(async (req, res, next) => {
  const chat = await Context.findById(req.params.id);
  if (!chat) return next(new apiError("Chat not found", 404));
  res.status(200).json({ success: true, data: chat });
});

/**
 * POST / PUT chat handler
 */
export const handleChat = catchAsyncError(async (req, res, next) => {
  const { message, model = DEFAULT_MODEL, medicalReport } = req.body;
  const userId = req.body.userId || req.params.userId;

  if (!message || !message.trim()) {
    return next(new apiError("Message cannot be empty", 400));
  }

  let chatDoc = await Context.findOne({
    userId: new mongoose.Types.ObjectId(userId),
  });

  if (!chatDoc) chatDoc = new Context({ userId, context: [] });

  let didSummarize = false;

  /**
   * --- SUMMARIZATION ---
   */
  const rawMessages = chatDoc.context.filter(
    (m) => m.role === "user" || m.role === "model",
  );

  if (rawMessages.length >= MAX_RAW_MESSAGES) {
    const formattedHistory = rawMessages
      .map((m) => `${m.role === "user" ? "USER" : "MODEL"}: ${m.content}`)
      .join("\n");

    const summaryPayload = {
      contents: [
        {
          role: "user",
          parts: [
            {
              text:
                "Summarize the following conversation into a concise paragraph. " +
                "Preserve facts, preferences, and ongoing tasks.\n\n" +
                formattedHistory,
            },
          ],
        },
      ],
    };

    const summaryRes = await callGemini(model, summaryPayload);
    const summaryData = await summaryRes.json();

    const summaryText = summaryData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (summaryText) {
      chatDoc.context = [
        {
          role: "memory",
          content: summaryText,
        },
      ];
      didSummarize = true;
    }
  }

  /**
   * --- MAIN CHAT ---
   */
  const history = buildGeminiHistory(chatDoc.context);

  const formattedReport = formatMedicalReport(medicalReport);

  const systemText = formattedReport
    ? `You are a helpful medical assistant chatbot. You have access to the patient's medical report below. Use it to provide informed, empathetic responses. Respond precisely and use simple language. Base your answer on the conversation history, summary, and the patient's medical data.\n\n--- PATIENT MEDICAL REPORT ---\n${formattedReport}--- END OF REPORT ---`
    : "Respond precisely. Use simple language. Base your answer on the conversation history and summary.";

  const chatPayload = {
    contents: [
      ...history,
      {
        role: "user",
        parts: [{ text: message }],
      },
    ],
    system_instruction: {
      parts: [
        {
          text: systemText,
        },
      ],
    },
  };

  const response = await callGemini(model, chatPayload);
  const data = await response.json();

  if (!response.ok) {
    return next(
      new apiError(data.error?.message || "Gemini API error", response.status),
    );
  }

  const modelText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

  /**
   * --- PERSIST ---
   */
  chatDoc.context.push(
    { role: "user", content: message },
    { role: "model", content: modelText },
  );

  await chatDoc.save();

  res.status(200).json({
    success: true,
    message: modelText,
    chatId: chatDoc._id,
    summarized: didSummarize,
  });
});

// aliases
export const newChat = handleChat;
export const chatWithContext = handleChat;

/**
 * Middleware
 */
export const validateObjectId = (field) => (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params[field])) {
    return res.status(400).json({ message: `Invalid ID for ${field}` });
  }
  next();
};
