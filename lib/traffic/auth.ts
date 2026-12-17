import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE_SESSION = "pf_tsess";
export const COOKIE_OWNER = "pf_towner";
export const COOKIE_VID = "pf_vid";

export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
export const OWNER_TTL_SECONDS = 365 * 24 * 60 * 60;
export const VID_TTL_SECONDS = 2 * 365 * 24 * 60 * 60;

/** Shared passphrase for the dashboard. Missing or empty means the dashboard is closed. */
export function adminKey(): string | null {
  const value = process.env.TRAFFIC_ADMIN_KEY?.trim();
  return value ? value : null;
}

function keyOrEmpty(): string {
  return adminKey() ?? "";
}

/** Constant-time comparison of the passphrase against TRAFFIC_ADMIN_KEY. */
export function verifyKey(candidate: unknown): boolean {
  const key = adminKey();
  if (!key || typeof candidate !== "string" || candidate.length === 0 || candidate.length > 512) {
    return false;
  }
  const given = createHash("sha256").update(candidate, "utf8").digest();
  const expected = createHash("sha256").update(key, "utf8").digest();
  return timingSafeEqual(given, expected);
}

function hmac(value: string): Buffer {
  return createHmac("sha256", keyOrEmpty()).update(`portfolio-traffic:${value}`).digest();
}

/** Signed, expiring token stored in an HttpOnly cookie. */
export function signToken(kind: "session" | "owner", ttlSeconds: number, now = Date.now()): string {
  const expires = Math.floor(now / 1000) + ttlSeconds;
  const payload = `${kind}.${expires}`;
  return `${payload}.${hmac(payload).toString("base64url")}`;
}

export function verifyToken(kind: "session" | "owner", token: string | undefined, now = Date.now()): boolean {
  if (!token || !adminKey()) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [tokenKind, expiresRaw, signature] = parts;
  if (tokenKind !== kind) return false;
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || expires * 1000 <= now) return false;
  const expected = hmac(`${tokenKind}.${expiresRaw}`);
  let given: Buffer;
  try {
    given = Buffer.from(signature, "base64url");
  } catch {
    return false;
  }
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * Static server-to-server token for the optional local Express fallback store.
 * server/index.mjs derives the same value from TRAFFIC_ADMIN_KEY.
 */
export function storeToken(): string {
  return createHmac("sha256", keyOrEmpty()).update("portfolio-traffic-store").digest("hex");
}

/**
 * One-way salted hash of the client IP. The raw IP never leaves the request.
 * The salt defaults to the admin key so the hash cannot be reversed by brute force.
 */
export function hashIp(ip: string): string {
  const salt = process.env.TRAFFIC_IP_SALT?.trim() || adminKey() || "portfolio-traffic";
  return createHmac("sha256", salt).update(`ip:${ip}`).digest("hex").slice(0, 32);
}

export function validId(value: unknown, min = 8, max = 72): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]+$/.test(value) && value.length >= min && value.length <= max;
}
