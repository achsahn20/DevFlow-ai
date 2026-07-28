import { createHash, randomBytes } from "node:crypto";

export function generateOpaqueToken(byteLength = 48) {
  return randomBytes(byteLength).toString("hex");
}

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
