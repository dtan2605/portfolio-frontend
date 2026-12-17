import type { NextRequest } from "next/server";
import { hashIp } from "./auth";

/** Best-effort client IP as seen by Vercel / Next. Never stored or returned raw. */
export function clientIp(req: NextRequest): string {
  const real = req.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "0.0.0.0";
}

export function hashClientIp(req: NextRequest): string {
  return hashIp(clientIp(req));
}

export function requestHost(req: NextRequest): string {
  return (req.headers.get("host") ?? req.nextUrl.host ?? "").toLowerCase();
}

export function isLocalHost(host: string): boolean {
  const name = host.replace(/:\d+$/, "").replace(/^\[|\]$/g, "");
  return (
    name === "localhost" ||
    name === "127.0.0.1" ||
    name === "::1" ||
    name === "0.0.0.0" ||
    name.endsWith(".local")
  );
}

export function isSecureRequest(req: NextRequest): boolean {
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  return req.nextUrl.protocol === "https:";
}

/** Accept same-origin beacons plus explicitly allowed extra origins. */
export function originAllowed(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    const host = requestHost(req);
    const allowed = (process.env.TRAFFIC_ALLOWED_ORIGINS ?? "")
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const ownHosts = [host, host.replace(/^www\./, "")];
    const originHost = parsed.host.toLowerCase();
    return (
      ownHosts.includes(originHost) ||
      allowed.includes(originHost) ||
      allowed.includes(origin.toLowerCase())
    );
  } catch {
    return false;
  }
}

export function decodeHeader(value: string | null, max = 80): string | undefined {
  if (!value) return undefined;
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    // Keep the raw value when it is not URL-encoded.
  }
  decoded = decoded
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
  return decoded || undefined;
}

/** Vercel populates these headers automatically on every deployment. */
export function geoFromRequest(req: NextRequest): { country?: string; region?: string; city?: string } {
  const country = decodeHeader(req.headers.get("x-vercel-ip-country"), 8)?.toUpperCase();
  const region = decodeHeader(req.headers.get("x-vercel-ip-country-region"), 80);
  const city = decodeHeader(req.headers.get("x-vercel-ip-city"), 80);
  return { country: country || undefined, region, city };
}

/* --------------------------------------------------------------------------
   Small in-memory fixed-window rate limiter (per server instance)
   -------------------------------------------------------------------------- */

const buckets = new Map<string, number[]>();

export function rateLimited(bucket: string, key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const id = `${bucket}:${key}`;
  const recent = (buckets.get(id) ?? []).filter((time) => now - time < windowMs);
  recent.push(now);
  buckets.set(id, recent);

  if (buckets.size > 4000) {
    for (const [name, times] of buckets) {
      if (times.length === 0 || now - times[times.length - 1] > 60 * 60 * 1000) buckets.delete(name);
    }
  }
  return recent.length > max;
}
