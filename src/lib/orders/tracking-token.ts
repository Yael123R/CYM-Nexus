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
