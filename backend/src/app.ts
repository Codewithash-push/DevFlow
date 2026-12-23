
import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";
import { db } from "./prisma/db.js";

import authRouter from "./modules/auth/auth.routes.js";
import workspaceRouter from "./modules/workspace/workspace.routes.js";
import projectRouter from "./modules/Project/project.routes.js";
import taskRouter from "./modules/Task/task.routes.js";
import issueRouter from "./modules/Issue/issue.routes.js";
import githubRouter from "./modules/GitHub/github.routes.js";
import aiRouter from "./modules/AI/ai.routes.js";
import notificationRouter from "./modules/Notifications/notification.routes.js";
import commentRouter from "./modules/Comments/comment.routes.js";

const app = express();

// ============================================
// SECURITY MIDDLEWARE
// ============================================

app.use(helmet());

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  }),
);

// ============================================
// GITHUB WEBHOOK - RAW BODY
// IMPORTANT: Must be before express.json()
// ============================================

app.use(
  "/api/github/webhook",
  express.raw({
    type: "application/json",
    limit: "1mb",
  }),
);

// ============================================
// GLOBAL BODY PARSING
// ============================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================
// API ROUTES
// ============================================

app.use("/api/auth", authRouter);
app.use("/api/workspaces", workspaceRouter);
app.use("/api/projects", projectRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/issues", issueRouter);
app.use("/api/github", githubRouter);
app.use("/api/ai", aiRouter);
app.use("/api/notifications", notificationRouter);
app.use("/api/comments", commentRouter);

// ============================================
// HEALTH CHECK
// ============================================

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "DevFlow API is running",
    timestamp: new Date().toISOString(),
  });
});

// ============================================
// DATABASE HEALTH CHECK
// ============================================

app.get("/api/health/db", async (_req, res) => {
  try {
    const plan = db.sql.public.User
      .select("id")
      .limit(1)
      .build();

    await db.runtime().query(plan);

    res.status(200).json({
      success: true,
      message: "Database connection successful",
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

export default app;
