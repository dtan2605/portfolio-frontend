import { NextResponse, type NextRequest } from "next/server";
import projectData from "@/data/projects.json";
import { COOKIE_SESSION, COOKIE_VID, validId, verifyToken } from "@/lib/traffic/auth";
import { buildSummary, parseRange } from "@/lib/traffic/core";
import { hashClientIp } from "@/lib/traffic/http";
import { getTrafficStore } from "@/lib/traffic/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

type ProjectEntry = { slug: string; title: { vi: string; en: string } };

function projectsForSummary(): { slug: string; name: string }[] {
  return (projectData.projects as ProjectEntry[]).map((project) => ({
    slug: project.slug,
    name: project.title.vi.split(" — ")[0]?.trim() || project.slug,
  }));
}

export async function GET(request: NextRequest) {
  if (!verifyToken("session", request.cookies.get(COOKIE_SESSION)?.value)) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401, headers: NO_STORE });
  }

  const store = getTrafficStore();
  if (store.kind === "none") {
    return NextResponse.json({ error: "STORE_NOT_CONFIGURED" }, { status: 503, headers: NO_STORE });
  }

  const range = parseRange(request.nextUrl.searchParams.get("range"));
  try {
    const [events, exclusions] = await Promise.all([store.listEvents(), store.getExclusions()]);
    const vidCookie = request.cookies.get(COOKIE_VID)?.value;
    const summary = buildSummary({
      events,
      exclusions,
      range,
      store: store.kind,
      projects: projectsForSummary(),
      current: {
        vid: validId(vidCookie) ? vidCookie : null,
        ip: hashClientIp(request),
      },
    });
    return NextResponse.json(summary, { headers: NO_STORE });
  } catch (cause) {
    console.error("[traffic] summary failed:", (cause as Error).message);
    return NextResponse.json({ error: "STORE_UNAVAILABLE" }, { status: 503, headers: NO_STORE });
  }
}
