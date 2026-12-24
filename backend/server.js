import express from "express";
import connectDB from "./config/mongoDB.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import gameRoutes from "./routes/gameRoutes.js";
import connectCloudinary from "./config/cloudinary.js";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.static("public")); 
app.use(express.json());
app.use(cors());
app.use(cookieParser());

// Lets the website wake a sleeping server before anyone logs in
app.get("/api/health", (req, res) => res.json({ success: true }));
app.use("/api/auth", authRoutes);
app.use("/api/games", gameRoutes);

// Rejected uploads and malformed requests
app.use((err, req, res, next) => {
  const message = err.code === "LIMIT_FILE_SIZE" ? "Images can be up to 5 MB." : err.message;
  res.status(err.status || 400).json({ success: false, message });
});

connectDB();
connectCloudinary();
// process.on("uncaughtException", (err) => { process.exit(1);});
// process.on("SIGINT", () => {process.exit(0);});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
