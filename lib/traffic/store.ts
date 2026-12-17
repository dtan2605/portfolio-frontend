import { promises as fs } from "node:fs";
import path from "node:path";
import { storeToken } from "./auth";
import { RETENTION } from "./core";
import type { Exclusions, StoreKind, TrafficEvent } from "./types";

export interface TrafficStore {
  kind: StoreKind;
  persistent: boolean;
  addEvent(event: TrafficEvent): Promise<void>;
  /** Newest first, at most RETENTION entries. */
  listEvents(): Promise<TrafficEvent[]>;
  getExclusions(): Promise<Exclusions>;
  setExclusions(next: Exclusions): Promise<void>;
}

const EMPTY_EXCLUSIONS: Exclusions = { vids: {}, ips: {} };

function normalizeExclusions(raw: unknown): Exclusions {
  const value = (raw ?? {}) as Partial<Exclusions>;
  const clean = (record: unknown): Record<string, number> => {
    if (!record || typeof record !== "object") return {};
    const out: Record<string, number> = {};
    for (const [key, at] of Object.entries(record as Record<string, unknown>)) {
      if (typeof key === "string" && key.length > 0 && key.length <= 80) out[key] = Number(at) || 0;
    }
    return out;
  };
  return { vids: clean(value.vids), ips: clean(value.ips) };
}

/* --------------------------------------------------------------------------
   Upstash Redis / Vercel KV adapter (REST, no SDK dependency)
   -------------------------------------------------------------------------- */

const EVENTS_KEY = "portfolio:traffic:events";
const EXCLUSIONS_KEY = "portfolio:traffic:exclusions";

class RedisStore implements TrafficStore {
  kind: StoreKind = "redis";
  persistent = true;
  private url: string;
  private token: string;

  constructor(url: string, token: string) {
    this.url = url.replace(/\/+$/, "");
    this.token = token;
  }

  private async pipeline(commands: (string | number)[][]): Promise<unknown[]> {
    const response = await fetch(`${this.url}/pipeline`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${this.token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(commands.map((command) => command.map(String))),
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error(`traffic redis ${response.status}`);
    const payload = (await response.json()) as { result?: unknown; error?: string }[];
    if (!Array.isArray(payload)) throw new Error("traffic redis: unexpected response");
    return payload.map((entry) => {
      if (entry?.error) throw new Error(`traffic redis: ${entry.error}`);
      return entry?.result;
    });
  }

  async addEvent(event: TrafficEvent): Promise<void> {
    await this.pipeline([
      ["LPUSH", EVENTS_KEY, JSON.stringify(event)],
      ["LTRIM", EVENTS_KEY, 0, RETENTION - 1],
    ]);
  }

  async listEvents(): Promise<TrafficEvent[]> {
    const [raw] = await this.pipeline([["LRANGE", EVENTS_KEY, 0, RETENTION - 1]]);
    if (!Array.isArray(raw)) return [];
    const events: TrafficEvent[] = [];
    for (const item of raw) {
      if (typeof item !== "string") continue;
      try {
        events.push(JSON.parse(item) as TrafficEvent);
      } catch {
        // Skip a corrupted entry instead of failing the whole dashboard.
      }
    }
    return events;
  }

  async getExclusions(): Promise<Exclusions> {
    const [raw] = await this.pipeline([["GET", EXCLUSIONS_KEY]]);
    if (typeof raw !== "string" || !raw) return { vids: {}, ips: {} };
    try {
      return normalizeExclusions(JSON.parse(raw));
    } catch {
      return { vids: {}, ips: {} };
    }
  }

  async setExclusions(next: Exclusions): Promise<void> {
    await this.pipeline([["SET", EXCLUSIONS_KEY, JSON.stringify(normalizeExclusions(next))]]);
  }
}

/* --------------------------------------------------------------------------
   Local file adapter — used when running `next dev` / `next start` locally
   -------------------------------------------------------------------------- */

class FileStore implements TrafficStore {
  kind: StoreKind = "file";
  persistent = true;
  private dir = path.join(process.cwd(), "server", "data", "traffic");
  private eventsFile = path.join(this.dir, "events.jsonl");
  private exclusionsFile = path.join(this.dir, "exclusions.json");

  async addEvent(event: TrafficEvent): Promise<void> {
    await fs.mkdir(this.dir, { recursive: true });
    await fs.appendFile(this.eventsFile, `${JSON.stringify(event)}\n`, "utf8");
  }

  async listEvents(): Promise<TrafficEvent[]> {
    let raw: string;
    try {
      raw = await fs.readFile(this.eventsFile, "utf8");
    } catch (cause) {
      if ((cause as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw cause;
    }
    const lines = raw.split("\n").filter(Boolean);
    const events: TrafficEvent[] = [];
    for (let index = lines.length - 1; index >= 0 && events.length < RETENTION; index -= 1) {
      try {
        events.push(JSON.parse(lines[index]) as TrafficEvent);
      } catch {
        // Skip a corrupted line.
      }
    }
    return events;
  }

  async getExclusions(): Promise<Exclusions> {
    try {
      const raw = await fs.readFile(this.exclusionsFile, "utf8");
      return normalizeExclusions(JSON.parse(raw));
    } catch {
      return { vids: {}, ips: {} };
    }
  }

  async setExclusions(next: Exclusions): Promise<void> {
    await fs.mkdir(this.dir, { recursive: true });
    const temp = `${this.exclusionsFile}.tmp`;
    await fs.writeFile(temp, JSON.stringify(normalizeExclusions(next), null, 2), "utf8");
    await fs.rename(temp, this.exclusionsFile);
  }
}

/* --------------------------------------------------------------------------
   Remote adapter — forwards to the local Express API through API_ORIGIN.
   Keeps the live Vercel site working (while the owner's API/tunnel is up)
   without any extra cloud database; Upstash Redis above takes over when set.
   -------------------------------------------------------------------------- */

class ApiStore implements TrafficStore {
  kind: StoreKind = "api";
  persistent = false;
  private base: string;

  constructor(base: string) {
    this.base = base.replace(/\/+$/, "");
  }

  private async call<T>(pathname: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.base}${pathname}`, {
      ...init,
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "x-traffic-token": storeToken(),
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error(`traffic api ${response.status}`);
    return (await response.json()) as T;
  }

  async addEvent(event: TrafficEvent): Promise<void> {
    await this.call("/api/traffic/store/events", { method: "POST", body: JSON.stringify(event) });
  }

  async listEvents(): Promise<TrafficEvent[]> {
    const payload = await this.call<{ events?: TrafficEvent[] }>("/api/traffic/store/snapshot");
    return Array.isArray(payload.events) ? payload.events : [];
  }

  async getExclusions(): Promise<Exclusions> {
    const payload = await this.call<{ exclusions?: unknown }>("/api/traffic/store/exclusions");
    return normalizeExclusions(payload.exclusions);
  }

  async setExclusions(next: Exclusions): Promise<void> {
    await this.call("/api/traffic/store/exclusions", {
      method: "PUT",
      body: JSON.stringify({ exclusions: normalizeExclusions(next) }),
    });
  }
}

/* --------------------------------------------------------------------------
   Unconfigured adapter — the dashboard explains what to set up
   -------------------------------------------------------------------------- */

class NoneStore implements TrafficStore {
  kind: StoreKind = "none";
  persistent = false;

  async addEvent(): Promise<void> {
    throw new Error("TRAFFIC_STORE_NOT_CONFIGURED");
  }

  async listEvents(): Promise<TrafficEvent[]> {
    return [];
  }

  async getExclusions(): Promise<Exclusions> {
    return { ...EMPTY_EXCLUSIONS };
  }

  async setExclusions(): Promise<void> {
    throw new Error("TRAFFIC_STORE_NOT_CONFIGURED");
  }
}

/* --------------------------------------------------------------------------
   Selection
   -------------------------------------------------------------------------- */

let cached: { signature: string; store: TrafficStore } | null = null;

function createStore(): TrafficStore {
  const override = (process.env.TRAFFIC_STORE ?? "").trim().toLowerCase();
  const redisUrl = (process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? "").trim();
  const redisToken = (process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? "").trim();
  const apiOrigin = (process.env.API_ORIGIN ?? "").trim();
  const hasKey = Boolean(process.env.TRAFFIC_ADMIN_KEY?.trim());

  if (override === "none") return new NoneStore();
  if (override === "file") return new FileStore();
  if (override === "redis") {
    return redisUrl && redisToken ? new RedisStore(redisUrl, redisToken) : new NoneStore();
  }
  if (override === "api") {
    return apiOrigin && hasKey ? new ApiStore(apiOrigin) : new NoneStore();
  }

  if (redisUrl && redisToken) return new RedisStore(redisUrl, redisToken);
  if (process.env.VERCEL) {
    return apiOrigin && hasKey ? new ApiStore(apiOrigin) : new NoneStore();
  }
  return new FileStore();
}

export function getTrafficStore(): TrafficStore {
  const signature = [
    process.env.TRAFFIC_STORE ?? "",
    process.env.KV_REST_API_URL ?? "",
    process.env.KV_REST_API_TOKEN ?? "",
    process.env.UPSTASH_REDIS_REST_URL ?? "",
    process.env.UPSTASH_REDIS_REST_TOKEN ?? "",
    process.env.API_ORIGIN ?? "",
    process.env.VERCEL ?? "",
    process.env.TRAFFIC_ADMIN_KEY ? "key" : "",
  ].join("|");
  if (!cached || cached.signature !== signature) {
    cached = { signature, store: createStore() };
  }
  return cached.store;
}
