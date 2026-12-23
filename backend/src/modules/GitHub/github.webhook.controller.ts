
import type { Request, Response } from "express";
import { createHmac, timingSafeEqual } from "node:crypto";

import { env } from "../../config/env.js";
import { processGitHubWebhook } from "./github.webhook.service.js";

function verifyGitHubSignature(
  rawBody: Buffer,
  signature: string | undefined,
): boolean {
  const secret = env.GITHUB_WEBHOOK_SECRET;

  if (!secret || !signature) {
    return false;
  }

  if (!/^sha256=[a-f0-9]{64}$/i.test(signature)) {
    return false;
  }

  const expectedSignature = createHmac("sha256", secret)
    .update(rawBody)
    .digest();

  const receivedSignature = Buffer.from(
    signature.slice("sha256=".length),
    "hex",
  );

  if (expectedSignature.length !== receivedSignature.length) {
    return false;
  }

  return timingSafeEqual(expectedSignature, receivedSignature);
}

export async function githubWebhookController(
  req: Request,
  res: Response,
) {
  try {
    if (!Buffer.isBuffer(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Raw webhook request body is required.",
      });
    }

    const signature = req.headers["x-hub-signature-256"];

    if (typeof signature !== "string") {
      return res.status(401).json({
        success: false,
        message: "Missing GitHub webhook signature.",
      });
    }

    if (!verifyGitHubSignature(req.body, signature)) {
      return res.status(401).json({
        success: false,
        message: "Invalid GitHub webhook signature.",
      });
    }

    const event = req.headers["x-github-event"];

    if (typeof event !== "string") {
      return res.status(400).json({
        success: false,
        message: "Missing GitHub event header.",
      });
    }

    let payload: unknown;

    try {
      payload = JSON.parse(req.body.toString("utf8"));
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook JSON payload.",
      });
    }

    if (
      event === "push" ||
      event === "pull_request"
    ) {
      if (
        typeof payload !== "object" ||
        payload === null ||
        Array.isArray(payload)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid GitHub webhook payload.",
        });
      }

      await processGitHubWebhook(
        event,
        payload as Parameters<typeof processGitHubWebhook>[1],
      );
    }

    return res.status(200).json({
      success: true,
      message: "GitHub webhook received successfully.",
      event,
    });
  } catch (error) {
    console.error("GitHub webhook processing failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process GitHub webhook.",
    });
  }
}
