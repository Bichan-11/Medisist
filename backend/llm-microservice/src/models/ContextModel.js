import mongoose, { Schema, model } from "mongoose";

const contextItemSchema = new Schema(
  {
    role: {
      type: String,
      // user  → end user
      // model → Gemini response
      // memory → summarized synthetic memory (DB-only)
      enum: ["user", "model", "memory"],
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

const contextSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
      unique: true, // one chat per user (intentional)
    },
    context: {
      type: [contextItemSchema],
      default: [],
    },
  },
  { timestamps: true },
);

export const Context = model("Context", contextSchema);
