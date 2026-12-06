import { createHash, randomBytes } from "node:crypto";

export function generateTrackingToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");

  return {
    token,
    hash: hashTrackingToken(token),
  };
}

export function hashTrackingToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function isValidTrackingToken(token: string): boolean {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
    return false;
  }

  return Buffer.from(token, "base64url").length === 32;
}
