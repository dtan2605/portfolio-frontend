import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  adminKey,
  COOKIE_OWNER,
  COOKIE_SESSION,
  COOKIE_VID,
  OWNER_TTL_SECONDS,
  SESSION_TTL_SECONDS,
  signToken,
  validId,
  verifyKey,
  VID_TTL_SECONDS,
} from "@/lib/traffic/auth";
import { hashClientIp, isSecureRequest, rateLimited } from "@/lib/traffic/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };
const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000;

export async function POST(request: NextRequest) {
  const ip = hashClientIp(request);
  if (rateLimited("auth", ip, MAX_ATTEMPTS, ATTEMPT_WINDOW_MS)) {
    return NextResponse.json({ error: "TOO_MANY_ATTEMPTS" }, { status: 429, headers: NO_STORE });
  }
  if (!adminKey()) {
    return NextResponse.json({ error: "AUTH_NOT_CONFIGURED" }, { status: 503, headers: NO_STORE });
  }

  let body: { key?: unknown };
  try {
    body = (await request.json()) as { key?: unknown };
  } catch {
    return NextResponse.json({ error: "BAD_BODY" }, { status: 400, headers: NO_STORE });
  }
  if (!verifyKey(body?.key)) {
    return NextResponse.json({ error: "INVALID_KEY" }, { status: 401, headers: NO_STORE });
  }

  const secure = isSecureRequest(request);
  const response = NextResponse.json({ ok: true }, { headers: NO_STORE });

  response.cookies.set({
    name: COOKIE_SESSION,
    value: signToken("session", SESSION_TTL_SECONDS),
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  // Marks this browser as the owner's: tracker beacons from it are ignored from now on.
  response.cookies.set({
    name: COOKIE_OWNER,
    value: signToken("owner", OWNER_TTL_SECONDS),
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: OWNER_TTL_SECONDS,
  });
  if (!validId(request.cookies.get(COOKIE_VID)?.value)) {
    response.cookies.set({
      name: COOKIE_VID,
      value: randomUUID(),
      httpOnly: false,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: VID_TTL_SECONDS,
    });
  }
  return response;
}

/** Ends the dashboard session. The owner-exclusion cookie intentionally stays. */
export async function DELETE(request: NextRequest) {
  const response = NextResponse.json({ ok: true }, { headers: NO_STORE });
  response.cookies.set({
    name: COOKIE_SESSION,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: 0,
  });
  return response;
}
