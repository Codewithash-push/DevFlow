
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "../../config/env.js";

const STATE_TTL_MS = 10 * 60 * 1000;

export type OAuthStatePurpose = "connect" | "login";

interface BaseOAuthStatePayload {
  purpose: OAuthStatePurpose;
  nonce: string;
  expiresAt: number;
}

interface ConnectOAuthStatePayload extends BaseOAuthStatePayload {
  purpose: "connect";
  userId: number;
}

interface LoginOAuthStatePayload extends BaseOAuthStatePayload {
  purpose: "login";
}

export type OAuthStatePayload =
  | ConnectOAuthStatePayload
  | LoginOAuthStatePayload;

function getStateSecret(): string {
  return env.JWT_SECRET;
}

function signPayload(payload: OAuthStatePayload): string {
  const encodedPayload = Buffer.from(
    JSON.stringify(payload),
  ).toString("base64url");

  const signature = createHmac("sha256", getStateSecret())
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

// Existing authenticated GitHub connection flow.
export function createOAuthState(userId: number): string {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error("Invalid user ID");
  }

  const payload: ConnectOAuthStatePayload = {
    purpose: "connect",
    userId,
    nonce: randomBytes(32).toString("hex"),
    expiresAt: Date.now() + STATE_TTL_MS,
  };

  return signPayload(payload);
}

// New public GitHub login/signup flow.
export function createGitHubLoginState(): string {
  const payload: LoginOAuthStatePayload = {
    purpose: "login",
    nonce: randomBytes(32).toString("hex"),
    expiresAt: Date.now() + STATE_TTL_MS,
  };

  return signPayload(payload);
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

  let payload: unknown;

  try {
    payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    );
  } catch {
    throw new Error("INVALID_OAUTH_STATE");
  }

  if (
    typeof payload !== "object" ||
    payload === null
  ) {
    throw new Error("INVALID_OAUTH_STATE");
  }

  const candidate = payload as Record<string, unknown>;

  if (
    typeof candidate.nonce !== "string" ||
    !/^[0-9a-f]{64}$/.test(candidate.nonce) ||
    typeof candidate.expiresAt !== "number" ||
    !Number.isSafeInteger(candidate.expiresAt) ||
    candidate.expiresAt <= Date.now()
  ) {
    throw new Error("INVALID_OAUTH_STATE");
  }

  if (candidate.purpose === "connect") {
    if (
      typeof candidate.userId !== "number" ||
      !Number.isSafeInteger(candidate.userId) ||
      candidate.userId <= 0
    ) {
      throw new Error("INVALID_OAUTH_STATE");
    }

    return candidate as unknown as ConnectOAuthStatePayload;
  }

  if (candidate.purpose === "login") {
    return candidate as unknown as LoginOAuthStatePayload;
  }

  throw new Error("INVALID_OAUTH_STATE");
}
