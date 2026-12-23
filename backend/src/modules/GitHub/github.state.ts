
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "../../config/env.js";

const STATE_TTL_MS = 10 * 60 * 1000;

interface OAuthStatePayload {
  userId: number;
  nonce: string;
  expiresAt: number;
}

function getStateSecret(): string {
  return env.JWT_SECRET;
}

export function createOAuthState(userId: number): string {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error("Invalid user ID");
  }

  const payload: OAuthStatePayload = {
    userId,
    nonce: randomBytes(32).toString("hex"),
    expiresAt: Date.now() + STATE_TTL_MS,
  };

  const encodedPayload = Buffer.from(
    JSON.stringify(payload),
  ).toString("base64url");

  const signature = createHmac("sha256", getStateSecret())
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

export function verifyOAuthState(
  state: string,
): OAuthStatePayload {
  const parts = state.split(".");

  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new Error("INVALID_OAUTH_STATE");
  }

  const [encodedPayload, suppliedSignature] = parts;

  const expectedSignature = createHmac(
    "sha256",
    getStateSecret(),
  )
    .update(encodedPayload)
    .digest();

  const actualSignature = Buffer.from(
    suppliedSignature,
    "base64url",
  );

  if (
    actualSignature.length !== expectedSignature.length ||
    !timingSafeEqual(actualSignature, expectedSignature)
  ) {
    throw new Error("INVALID_OAUTH_STATE");
  }

  let payload: OAuthStatePayload;

  try {
    payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as OAuthStatePayload;
  } catch {
    throw new Error("INVALID_OAUTH_STATE");
  }

  if (
    !Number.isSafeInteger(payload.userId) ||
    payload.userId <= 0 ||
    typeof payload.nonce !== "string" ||
    !/^[0-9a-f]{64}$/.test(payload.nonce) ||
    !Number.isSafeInteger(payload.expiresAt) ||
    payload.expiresAt <= Date.now()
  ) {
    throw new Error("INVALID_OAUTH_STATE");
  }

  return payload;
}
