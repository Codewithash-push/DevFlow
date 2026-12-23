
import {
    createCipheriv,
    createDecipheriv,
    randomBytes,
  } from "node:crypto";
  
  import { env } from "../../config/env.js";
  
  const ALGORITHM = "aes-256-gcm";
  const IV_LENGTH = 12;
  const AUTH_TAG_LENGTH = 16;
  
  const encryptionKey = Buffer.from(
    env.GITHUB_TOKEN_ENCRYPTION_KEY,
    "hex",
  );
  
  if (encryptionKey.length !== 32) {
    throw new Error("GitHub encryption key must be 32 bytes");
  }
  
  export function encryptGitHubToken(token: string): string {
    if (!token.trim()) {
      throw new Error("Cannot encrypt an empty GitHub token");
    }
  
    const iv = randomBytes(IV_LENGTH);
  
    const cipher = createCipheriv(ALGORITHM, encryptionKey, iv);
  
    const encrypted = Buffer.concat([
      cipher.update(token, "utf8"),
      cipher.final(),
    ]);
  
    const authTag = cipher.getAuthTag();
  
    return [
      iv.toString("base64url"),
      authTag.toString("base64url"),
      encrypted.toString("base64url"),
    ].join(".");
  }
  
  export function decryptGitHubToken(
    encryptedToken: string,
  ): string {
    const parts = encryptedToken.split(".");
  
    if (parts.length !== 3) {
      throw new Error("Invalid encrypted GitHub token format");
    }
  
    const [ivEncoded, authTagEncoded, encryptedEncoded] = parts;
  
    if (!ivEncoded || !authTagEncoded || !encryptedEncoded) {
      throw new Error("Invalid encrypted GitHub token data");
    }
  
    const iv = Buffer.from(ivEncoded, "base64url");
    const authTag = Buffer.from(authTagEncoded, "base64url");
    const encrypted = Buffer.from(encryptedEncoded, "base64url");
  
    if (
      iv.length !== IV_LENGTH ||
      authTag.length !== AUTH_TAG_LENGTH ||
      encrypted.length === 0
    ) {
      throw new Error("Invalid encrypted GitHub token data");
    }
  
    const decipher = createDecipheriv(
      ALGORITHM,
      encryptionKey,
      iv,
    );
  
    decipher.setAuthTag(authTag);
  
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
  
    return decrypted.toString("utf8");
  }
  