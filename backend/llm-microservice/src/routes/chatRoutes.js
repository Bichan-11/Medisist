import express from "express";
import {
  getAllChatsOfUser,
  getSpecificChat,
  newChat,
  handleChat,
  validateObjectId,
} from "../controllers/chatController.js";

const Router = express.Router();

// Accept medicalReport, userId, message from body (called by main backend)
Router.post("/", handleChat);

// Get history or post a new message
Router.route("/:userId")
  .get(validateObjectId("userId"), getAllChatsOfUser)
  .post(validateObjectId("userId"), newChat);

// Get specific chat document by its MongoDB ID
Router.get("/chat/:id", validateObjectId("id"), getSpecificChat);

export default Router;
