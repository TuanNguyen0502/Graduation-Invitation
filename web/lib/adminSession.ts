import { createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE = "admin_session";
const secret = () => process.env.ADMIN_SESSION_SECRET ?? process.env.ADMIN_PASSWORD ?? "";

export const sessionToken = () => createHmac("sha256", secret()).update("admin-session").digest("hex");

export function isValidToken(token: string | undefined): boolean {
  if (!token || !secret()) return false;
  const a = Buffer.from(token), b = Buffer.from(sessionToken());
  return a.length === b.length && timingSafeEqual(a, b);
}

export function passwordOk(given: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
