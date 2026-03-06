import mongoose from "mongoose";
import app from "./app.js";

mongoose
  .connect("mongodb://127.0.0.1:27017/chat")
  .then(() => console.log("database connected successfully"));

app.listen(3000, () => {
  console.log("server running on port: " + 3000);
});
