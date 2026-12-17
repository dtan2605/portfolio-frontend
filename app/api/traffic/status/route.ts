import { NextResponse } from "next/server";
import { adminKey } from "@/lib/traffic/auth";
import { RETENTION } from "@/lib/traffic/core";
import { getTrafficStore } from "@/lib/traffic/store";
import type { TrafficStatus } from "@/lib/traffic/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

export async function GET() {
  const store = getTrafficStore();
  const status: TrafficStatus = {
    authConfigured: Boolean(adminKey()),
    store: store.kind,
    persistent: store.persistent,
    retention: RETENTION,
  };
  return NextResponse.json(status, { headers: NO_STORE });
}
