import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  COOKIE_OWNER,
  COOKIE_VID,
  validId,
  verifyToken,
} from "@/lib/traffic/auth";
import {
  isBotUa,
  isTrafficEventType,
  normalizePath,
  normalizeReferrer,
  parseUa,
} from "@/lib/traffic/core";
import {
  geoFromRequest,
  hashClientIp,
  isLocalHost,
  originAllowed,
  rateLimited,
  requestHost,
} from "@/lib/traffic/http";
import { getTrafficStore } from "@/lib/traffic/store";
import type { Exclusions, TrafficEvent, TrafficLinkKind } from "@/lib/traffic/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

function reply(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return reply(400, { error: "BAD_BODY" });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return reply(400, { error: "BAD_BODY" });
  }

  if (!originAllowed(request)) return reply(403, { error: "ORIGIN_NOT_ALLOWED" });

  const type = body.type;
  if (!isTrafficEventType(type)) return reply(400, { error: "BAD_TYPE" });

  const ipHash = hashClientIp(request);
  if (rateLimited("event", ipHash, 120, 60_000)) {
    return reply(429, { error: "TOO_MANY_EVENTS" });
  }

  const ua = request.headers.get("user-agent") ?? "";
  if (isBotUa(ua)) return reply(202, { recorded: false, reason: "bot" });

  // Local previews (the owner's dev machine) never pollute production numbers.
  if (isLocalHost(requestHost(request)) && process.env.TRAFFIC_COUNT_LOCAL !== "true") {
    return reply(202, { recorded: false, reason: "local" });
  }

  // This browser signed into the dashboard: it is the owner's machine.
  if (verifyToken("owner", request.cookies.get(COOKIE_OWNER)?.value)) {
    return reply(202, { recorded: false, reason: "owner" });
  }

  const store = getTrafficStore();
  if (store.kind === "none") return reply(202, { recorded: false, reason: "unconfigured" });

  const cookieVid = request.cookies.get(COOKIE_VID)?.value;
  const vid = validId(body.vid) ? body.vid : validId(cookieVid) ? cookieVid : `anon_${ipHash.slice(0, 16)}`;
  const sid = validId(body.sid) ? body.sid : `sess_${ipHash.slice(0, 16)}`;

  let exclusions: Exclusions | null;
  try {
    exclusions = await store.getExclusions();
  } catch {
    exclusions = null;
  }
  if (exclusions && (exclusions.vids[vid] || exclusions.ips[ipHash])) {
    return reply(202, { recorded: false, reason: "excluded" });
  }

  let path: string | undefined;
  if (type === "page_view") {
    const normalized = normalizePath(body.path);
    if (!normalized) return reply(400, { error: "BAD_PATH" });
    path = normalized;
  }

  const slug =
    typeof body.slug === "string" && /^[a-z0-9-]{1,40}$/.test(body.slug) ? body.slug : undefined;
  if (type === "project_open" && !slug) return reply(400, { error: "BAD_SLUG" });

  const linkKind: TrafficLinkKind | undefined =
    body.linkKind === "live" || body.linkKind === "repo" || body.linkKind === "other"
      ? body.linkKind
      : undefined;
  const target =
    typeof body.target === "string" && /^[a-z0-9.-]{1,100}$/i.test(body.target)
      ? body.target.toLowerCase()
      : undefined;

  const { device, browser, os } = parseUa(ua);
  const geo = geoFromRequest(request);

  const event: TrafficEvent = {
    id: `evt_${Date.now().toString(36)}_${randomUUID().slice(0, 8)}`,
    ts: Date.now(),
    type,
    vid,
    sid,
    ip: ipHash,
    ...(path ? { path } : {}),
    ...(slug ? { slug } : {}),
    ...(linkKind ? { linkKind } : {}),
    ...(target ? { target } : {}),
    ...(type === "page_view" ? { ref: normalizeReferrer(body.ref, requestHost(request)) } : {}),
    device,
    browser,
    os,
    ...geo,
  };

  try {
    await store.addEvent(event);
  } catch (cause) {
    console.error("[traffic] store write failed:", (cause as Error).message);
    return reply(503, { error: "STORE_UNAVAILABLE" });
  }
  return reply(202, { recorded: true });
}
