import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRouter from "./routes/auth.routes.js";
import errorMiddleware from "./Middlewares/error.js";
import leadRouter from "./routes/lead.routes.js";

dotenv.config();

export const app = express();

// ✅ FULL OPEN CORS (this already handles OPTIONS)
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

/**
 * ✅ HEALTH CHECK – CRM BACKEND STATUS
 * No auth, no DB dependency
 */
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CRM backend is working",
    service: "crm-backend",
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/leads", leadRouter);

// ❗ MUST BE LAST
app.use(errorMiddleware);
