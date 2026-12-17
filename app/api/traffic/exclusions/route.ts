import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSION, COOKIE_VID, validId, verifyToken } from "@/lib/traffic/auth";
import { hashClientIp } from "@/lib/traffic/http";
import { getTrafficStore } from "@/lib/traffic/store";
import type { Exclusions } from "@/lib/traffic/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };
const MAX_ENTRIES = 100;

function trimOldest(record: Record<string, number>): Record<string, number> {
  const entries = Object.entries(record).sort((a, b) => b[1] - a[1]);
  return Object.fromEntries(entries.slice(0, MAX_ENTRIES));
}

export async function POST(request: NextRequest) {
  if (!verifyToken("session", request.cookies.get(COOKIE_SESSION)?.value)) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401, headers: NO_STORE });
  }

  const store = getTrafficStore();
  if (store.kind === "none") {
    return NextResponse.json({ error: "STORE_NOT_CONFIGURED" }, { status: 503, headers: NO_STORE });
  }

  let body: { action?: unknown; kind?: unknown; id?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "BAD_BODY" }, { status: 400, headers: NO_STORE });
  }

  const action = body?.action;
  if (action !== "add-device" && action !== "add-network" && action !== "remove") {
    return NextResponse.json({ error: "BAD_ACTION" }, { status: 400, headers: NO_STORE });
  }

  try {
    const current: Exclusions = await store.getExclusions();
    const next: Exclusions = { vids: { ...current.vids }, ips: { ...current.ips } };

    if (action === "add-device") {
      const vid = request.cookies.get(COOKIE_VID)?.value;
      if (!validId(vid)) {
        return NextResponse.json({ error: "NO_DEVICE_ID" }, { status: 400, headers: NO_STORE });
      }
      next.vids[vid] = Date.now();
      next.vids = trimOldest(next.vids);
    } else if (action === "add-network") {
      const ipHash = hashClientIp(request);
      next.ips[ipHash] = Date.now();
      next.ips = trimOldest(next.ips);
    } else {
      const kind = body.kind;
      const id = body.id;
      if ((kind !== "vid" && kind !== "ip") || typeof id !== "string" || id.length === 0 || id.length > 80) {
        return NextResponse.json({ error: "BAD_TARGET" }, { status: 400, headers: NO_STORE });
      }
      if (kind === "vid") delete next.vids[id];
      else delete next.ips[id];
    }

    await store.setExclusions(next);
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  } catch (cause) {
    console.error("[traffic] exclusions failed:", (cause as Error).message);
    return NextResponse.json({ error: "STORE_UNAVAILABLE" }, { status: 503, headers: NO_STORE });
  }
}
