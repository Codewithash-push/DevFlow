
import type { Request, Response } from "express";

import type { AuthenticatedRequest } from "../../middleware/auth.middleware.js";
import { generateAIResponse } from "./ai.service.js";

export async function chatWithAIController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const authReq = req as AuthenticatedRequest;

    if (!authReq.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const { prompt } = req.body as {
      prompt?: unknown;
    };

    if (typeof prompt !== "string" || !prompt.trim()) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid prompt",
      });
      return;
    }

    if (prompt.length > 12000) {
      res.status(400).json({
        success: false,
        message: "Prompt cannot exceed 12000 characters",
      });
      return;
    }

    const result = await generateAIResponse(prompt);

    res.status(200).json({
      success: true,
      data: {
        answer: result.answer,
      },
    });
  } catch (error) {
    console.error("AI Controller Error:", error);

    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to generate AI response",
    });
  }
}
