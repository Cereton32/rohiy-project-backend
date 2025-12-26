import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRouter from "./routes/auth.routes.js";
import errorMiddleware from "./Middlewares/error.js";
import leadRouter from "./routes/lead.routes.js";

dotenv.config();

export const app = express();

/* ================== BODY SIZE LIMIT ================== */
// MUST be before routes
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

/* ================== CORS ================== */
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

/* ================== HEALTH CHECK ================== */
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CRM backend is running",
    uptime: process.uptime(),
  });
});

/* ================== ROUTES ================== */
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/leads", leadRouter);

/* ================== ERROR HANDLER ================== */
app.use(errorMiddleware);
