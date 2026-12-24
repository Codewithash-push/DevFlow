
import dotenv from "dotenv";

dotenv.config();

const requiredEnv = [
  "FRONTEND_URL",
  "DATABASE_URL",
  "JWT_SECRET",
  "GITHUB_CLIENT_ID",
  "GITHUB_CLIENT_SECRET",
  "GITHUB_CALLBACK_URL",
  "GITHUB_TOKEN_ENCRYPTION_KEY",
  "OPENAI_API_KEY",
] as const;

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const jwtSecret = process.env.JWT_SECRET!;

if (jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters long");
}

const encryptionKey = process.env.GITHUB_TOKEN_ENCRYPTION_KEY!;

if (!/^[0-9a-fA-F]{64}$/.test(encryptionKey)) {
  throw new Error(
    "GITHUB_TOKEN_ENCRYPTION_KEY must be exactly 64 hexadecimal characters",
  );
}

const port = Number(process.env.PORT ?? 5000);

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  throw new Error("PORT must be a valid port number");
}

export const env = {
  PORT: port,
  NODE_ENV: process.env.NODE_ENV ?? "development",
  FRONTEND_URL: process.env.FRONTEND_URL!,
  DATABASE_URL: process.env.DATABASE_URL!,
  JWT_SECRET: jwtSecret,

  GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID!,
  GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET!,
  GITHUB_CALLBACK_URL: process.env.GITHUB_CALLBACK_URL!,
  GITHUB_TOKEN_ENCRYPTION_KEY: encryptionKey,

  GITHUB_WEBHOOK_SECRET: process.env.GITHUB_WEBHOOK_SECRET ?? "",

  OPENAI_API_KEY: process.env.OPENAI_API_KEY!,
} as const;
