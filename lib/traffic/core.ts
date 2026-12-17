import type {
  Exclusions,
  StoreKind,
  SummaryBucket,
  SummaryProject,
  SummaryRecent,
  TrafficEvent,
  TrafficEventType,
  TrafficRange,
  TrafficSummary,
  WindowStats,
} from "./types";

export const RETENTION = 10_000;
/** The owner lives in Việt Nam (UTC+7, no DST); days and charts use this clock. */
export const TZ_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const ONLINE_WINDOW_MS = 5 * 60 * 1000;
const RECENT_LIMIT = 40;
const ALL_CHART_MAX_DAYS = 120;

export const EVENT_TYPES: readonly TrafficEventType[] = [
  "page_view",
  "project_open",
  "outbound_click",
  "contact_submit",
];

export function isTrafficEventType(value: unknown): value is TrafficEventType {
  return typeof value === "string" && (EVENT_TYPES as readonly string[]).includes(value);
}

/* --------------------------------------------------------------------------
   User agent + request normalisation
   -------------------------------------------------------------------------- */

const BOT_UA =
  /bot\b|bot[\/_-]|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|pinterest|vkshare|w3c_validator|whatsapp|telegrambot|discordbot|slackbot|headlesschrome|phantomjs|lighthouse|pagespeed|gtmetrix|pingdom|uptime|curl\/|wget\/|python-requests|python-urllib|go-http-client|okhttp|axios\/|node-fetch|undici|postmanruntime|insomnia|mongodb|datadog|newrelic|statuscake|site24x7|applebot|googlebot|yandex|baiduspider|duckduckbot/i;

export function isBotUa(ua: string | null | undefined): boolean {
  if (!ua || ua.trim().length < 12) return true;
  return BOT_UA.test(ua);
}

export function parseUa(ua: string): { device: string; browser: string; os: string } {
  const device = /iPad|Tablet|PlayBook|Silk|Nexus (?:7|9|10)|SM-T\d/i.test(ua)
    ? "tablet"
    : /Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)
      ? "mobile"
      : "desktop";

  let browser = "Khác";
  if (/Edg(?:e|A|iOS)?\//.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/.test(ua)) browser = "Opera";
  else if (/SamsungBrowser\//.test(ua)) browser = "Samsung Internet";
  else if (/Chrome\/|CriOS\//.test(ua)) browser = "Chrome";
  else if (/Firefox\/|FxiOS\//.test(ua)) browser = "Firefox";
  else if (/Safari\//.test(ua)) browser = "Safari";

  let os = "Khác";
  if (/Windows NT|Windows Phone/.test(ua)) os = "Windows";
  else if (/Android/.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/.test(ua)) os = "iOS";
  else if (/Mac OS X|Macintosh/.test(ua)) os = "macOS";
  else if (/CrOS/.test(ua)) os = "ChromeOS";
  else if (/Linux/.test(ua)) os = "Linux";

  return { device, browser, os };
}

export function normalizePath(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let value = raw.trim();
  if (!value.startsWith("/")) return null;
  value = value.split(/[?#]/)[0];
  if (value.length > 1) value = value.replace(/\/+$/, "");
  if (!/^\/[A-Za-z0-9/_-]*$/.test(value)) return null;
  return value.slice(0, 120);
}

export function normalizeReferrer(raw: unknown, selfHost: string): string {
  if (typeof raw !== "string" || !raw.trim()) return "direct";
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return "direct";
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const self = selfHost.toLowerCase().replace(/:\d+$/, "").replace(/^\[|\]$/g, "").replace(/^www\./, "");
    if (!host || host === self) return "direct";
    return host.slice(0, 100);
  } catch {
    return "direct";
  }
}

/* --------------------------------------------------------------------------
   Labels (Vietnamese, matching the owner's dashboard)
   -------------------------------------------------------------------------- */

export const PAGE_LABELS: Record<string, string> = {
  "/vi": "Trang chủ · VI",
  "/en": "Trang chủ · EN",
  "/vi/projects": "Dự án · VI",
  "/en/projects": "Dự án · EN",
};

export function pageLabel(path: string): string {
  return PAGE_LABELS[path] ?? path;
}

const REFERRER_LABELS: Record<string, string> = {
  direct: "Trực tiếp / không rõ nguồn",
  "google.com": "Google",
  "google.com.vn": "Google",
  "bing.com": "Bing",
  "duckduckgo.com": "DuckDuckGo",
  "github.com": "GitHub",
  "linkedin.com": "LinkedIn",
  "l.facebook.com": "Facebook",
  "facebook.com": "Facebook",
  "m.facebook.com": "Facebook",
  "zalo.me": "Zalo",
  "chatgpt.com": "ChatGPT",
  "chat.openai.com": "ChatGPT",
  "perplexity.ai": "Perplexity",
  "t.co": "X / Twitter",
  "x.com": "X / Twitter",
  "vercel.com": "Vercel",
  "topcv.vn": "TopCV",
  "vietnamworks.com": "VietnamWorks",
  "itviec.com": "ITviec",
};

export function referrerLabel(key: string): string {
  return REFERRER_LABELS[key] ?? key;
}

const COUNTRY_NAMES: Record<string, string> = {
  VN: "Việt Nam",
  US: "Hoa Kỳ",
  SG: "Singapore",
  JP: "Nhật Bản",
  KR: "Hàn Quốc",
  AU: "Úc",
  GB: "Anh",
  DE: "Đức",
  FR: "Pháp",
  CA: "Canada",
  CN: "Trung Quốc",
  TW: "Đài Loan",
  TH: "Thái Lan",
  MY: "Malaysia",
  ID: "Indonesia",
  PH: "Philippines",
  IN: "Ấn Độ",
  NL: "Hà Lan",
  SE: "Thụy Điển",
  CH: "Thụy Sĩ",
  AE: "UAE",
  RU: "Nga",
  BR: "Brazil",
  NZ: "New Zealand",
  IE: "Ireland",
  PL: "Ba Lan",
  CZ: "Séc",
  DK: "Đan Mạch",
  NO: "Na Uy",
  FI: "Phần Lan",
  AT: "Áo",
  BE: "Bỉ",
  IT: "Ý",
  ES: "Tây Ban Nha",
  PT: "Bồ Đào Nha",
  IL: "Israel",
  TR: "Thổ Nhĩ Kỳ",
  SA: "Ả Rập Xê Út",
  PK: "Pakistan",
  BD: "Bangladesh",
  LK: "Sri Lanka",
  KH: "Campuchia",
  LA: "Lào",
  MM: "Myanmar",
};

export function locationLabel(country?: string, city?: string): string {
  const code = (country ?? "").trim().toUpperCase();
  const place = (city ?? "").trim();
  if (!code && !place) return "Không xác định";
  if (!code) return place;
  const name = COUNTRY_NAMES[code] ?? code;
  return place ? `${place}, ${name}` : name;
}

const DEVICE_LABELS: Record<string, string> = {
  mobile: "Điện thoại",
  tablet: "Máy tính bảng",
  desktop: "Máy tính",
  unknown: "Không rõ",
};

export function deviceLabel(value: string | undefined): string {
  return DEVICE_LABELS[value ?? "unknown"] ?? value ?? "Không rõ";
}

/* --------------------------------------------------------------------------
   Time helpers (UTC+7)
   -------------------------------------------------------------------------- */

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function dayKey(ts: number): string {
  const date = new Date(ts + TZ_OFFSET_MS);
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

export function hourOf(ts: number): number {
  return new Date(ts + TZ_OFFSET_MS).getUTCHours();
}

export function startOfLocalDay(ts: number): number {
  const date = new Date(ts + TZ_OFFSET_MS);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - TZ_OFFSET_MS;
}

export function dayLabel(key: string): string {
  const [, month, day] = key.split("-");
  return `${day}/${month}`;
}

export function parseRange(value: string | null): TrafficRange {
  return value === "today" || value === "7d" || value === "30d" ? value : "all";
}

/* --------------------------------------------------------------------------
   Aggregation
   -------------------------------------------------------------------------- */

type Bucket = { vids: Set<string>; views: number };

function emptyBucket(): Bucket {
  return { vids: new Set(), views: 0 };
}

function addToBucket(bucket: Bucket, event: TrafficEvent): void {
  bucket.vids.add(event.vid);
  if (event.type === "page_view") bucket.views += 1;
}

function statOf(events: TrafficEvent[]): WindowStats {
  const vids = new Set<string>();
  let views = 0;
  for (const event of events) {
    vids.add(event.vid);
    if (event.type === "page_view") views += 1;
  }
  return { visitors: vids.size, views };
}

function sortedBuckets(
  map: Map<string, { bucket: Bucket; label: string }>,
  order?: string[],
): SummaryBucket[] {
  const list = [...map.entries()].map(([key, value]) => ({
    key,
    label: value.label,
    visitors: value.bucket.vids.size,
    views: value.bucket.views,
  }));
  list.sort((a, b) => {
    if (order) {
      const ia = order.indexOf(a.key);
      const ib = order.indexOf(b.key);
      if (ia !== -1 || ib !== -1) return (ia === -1 ? order.length : ia) - (ib === -1 ? order.length : ib);
    }
    return b.visitors - a.visitors || b.views - a.views || a.key.localeCompare(b.key);
  });
  return list;
}

export function filterEvents(events: TrafficEvent[], exclusions: Exclusions): TrafficEvent[] {
  return events
    .filter((event) => {
      if (!event || typeof event !== "object") return false;
      if (typeof event.ts !== "number" || typeof event.vid !== "string") return false;
      if (!isTrafficEventType(event.type)) return false;
      if (exclusions.vids[event.vid]) return false;
      if (event.ip && exclusions.ips[event.ip]) return false;
      return true;
    })
    .sort((a, b) => b.ts - a.ts);
}

export type SummaryInput = {
  events: TrafficEvent[];
  exclusions: Exclusions;
  range: TrafficRange;
  now?: number;
  store: StoreKind;
  projects: { slug: string; name: string }[];
  current?: { vid: string | null; ip: string | null };
};

export function buildSummary(input: SummaryInput): TrafficSummary {
  const now = input.now ?? Date.now();
  const { exclusions, range, store } = input;
  const events = filterEvents(input.events, exclusions);

  const todayStart = startOfLocalDay(now);
  const day7Start = todayStart - 6 * DAY_MS;
  const day30Start = todayStart - 29 * DAY_MS;

  const todayEvents = events.filter((event) => event.ts >= todayStart);
  const d7Events = events.filter((event) => event.ts >= day7Start);
  const d30Events = events.filter((event) => event.ts >= day30Start);

  const rangeStart = range === "today" ? todayStart : range === "7d" ? day7Start : range === "30d" ? day30Start : -Infinity;
  const rangeEvents = range === "all" ? events : events.filter((event) => event.ts >= rangeStart);

  const totalsBase = statOf(rangeEvents);
  const totals = {
    ...totalsBase,
    sessions: new Set(rangeEvents.map((event) => event.sid).filter(Boolean)).size,
    opens: rangeEvents.filter((event) => event.type === "project_open").length,
    clicks: rangeEvents.filter((event) => event.type === "outbound_click").length,
    contacts: rangeEvents.filter((event) => event.type === "contact_submit").length,
  };

  const windows = {
    today: statOf(todayEvents),
    d7: statOf(d7Events),
    d30: statOf(d30Events),
    all: statOf(events),
  };

  const firstAt = events.length > 0 ? events[events.length - 1].ts : null;
  const lastAt = events.length > 0 ? events[0].ts : null;

  const onlineVids = new Set<string>();
  for (const event of events) {
    if (event.ts >= now - ONLINE_WINDOW_MS) onlineVids.add(event.vid);
  }

  /* Chart -------------------------------------------------------------- */
  let chart: TrafficSummary["chart"];
  if (range === "today") {
    const hours = Array.from({ length: 24 }, () => emptyBucket());
    for (const event of todayEvents) addToBucket(hours[hourOf(event.ts)], event);
    chart = {
      mode: "hour",
      points: hours.map((bucket, hour) => ({
        key: pad2(hour),
        visitors: bucket.vids.size,
        views: bucket.views,
      })),
    };
  } else {
    let chartStart: number;
    if (range === "7d") chartStart = day7Start;
    else if (range === "30d") chartStart = day30Start;
    else if (firstAt !== null) chartStart = Math.max(startOfLocalDay(firstAt), todayStart - (ALL_CHART_MAX_DAYS - 1) * DAY_MS);
    else chartStart = todayStart;

    const days = new Map<string, Bucket>();
    for (const event of rangeEvents) {
      const key = dayKey(event.ts);
      let bucket = days.get(key);
      if (!bucket) {
        bucket = emptyBucket();
        days.set(key, bucket);
      }
      addToBucket(bucket, event);
    }

    const points: TrafficSummary["chart"]["points"] = [];
    for (let cursor = chartStart; cursor <= todayStart; cursor += DAY_MS) {
      const key = dayKey(cursor);
      const bucket = days.get(key);
      points.push({ key, visitors: bucket?.vids.size ?? 0, views: bucket?.views ?? 0 });
    }
    chart = { mode: "day", points };
  }

  /* Pages -------------------------------------------------------------- */
  const pageMap = new Map<string, { bucket: Bucket; label: string }>();
  for (const event of rangeEvents) {
    if (event.type !== "page_view" || !event.path) continue;
    let entry = pageMap.get(event.path);
    if (!entry) {
      entry = { bucket: emptyBucket(), label: pageLabel(event.path) };
      pageMap.set(event.path, entry);
    }
    addToBucket(entry.bucket, event);
  }
  const pages = sortedBuckets(pageMap, ["/vi", "/en", "/vi/projects", "/en/projects"]);

  /* Projects ----------------------------------------------------------- */
  const projectStats = new Map<string, { vids: Set<string>; opens: number; live: number; repo: number; clicks: number }>();
  const ensureProject = (slug: string) => {
    let entry = projectStats.get(slug);
    if (!entry) {
      entry = { vids: new Set(), opens: 0, live: 0, repo: 0, clicks: 0 };
      projectStats.set(slug, entry);
    }
    return entry;
  };
  for (const event of rangeEvents) {
    if (!event.slug) continue;
    if (event.type === "project_open") {
      const entry = ensureProject(event.slug);
      entry.opens += 1;
      entry.vids.add(event.vid);
    } else if (event.type === "outbound_click") {
      const entry = ensureProject(event.slug);
      entry.clicks += 1;
      if (event.linkKind === "repo") entry.repo += 1;
      else if (event.linkKind === "live") entry.live += 1;
      entry.vids.add(event.vid);
    }
  }
  const configuredSlugs = new Set(input.projects.map((project) => project.slug));
  const projectList: SummaryProject[] = input.projects.map((project) => {
    const entry = projectStats.get(project.slug);
    return {
      slug: project.slug,
      name: project.name,
      visitors: entry?.vids.size ?? 0,
      opens: entry?.opens ?? 0,
      live: entry?.live ?? 0,
      repo: entry?.repo ?? 0,
      clicks: entry?.clicks ?? 0,
    };
  });
  for (const [slug, entry] of projectStats) {
    if (configuredSlugs.has(slug)) continue;
    projectList.push({
      slug,
      name: slug,
      visitors: entry.vids.size,
      opens: entry.opens,
      live: entry.live,
      repo: entry.repo,
      clicks: entry.clicks,
    });
  }

  /* Referrers ---------------------------------------------------------- */
  const referrerMap = new Map<string, { bucket: Bucket; label: string }>();
  for (const event of rangeEvents) {
    if (event.type !== "page_view") continue;
    const key = event.ref || "direct";
    let entry = referrerMap.get(key);
    if (!entry) {
      entry = { bucket: emptyBucket(), label: referrerLabel(key) };
      referrerMap.set(key, entry);
    }
    addToBucket(entry.bucket, event);
  }
  const referrers = sortedBuckets(referrerMap);

  /* Locations, devices, browsers --------------------------------------- */
  const locationMap = new Map<string, { bucket: Bucket; label: string }>();
  const deviceMap = new Map<string, { bucket: Bucket; label: string }>();
  const browserMap = new Map<string, { bucket: Bucket; label: string }>();
  for (const event of rangeEvents) {
    const country = (event.country ?? "").toUpperCase();
    const city = (event.city ?? "").trim();
    const locationKey = country || city ? `${country}|${city}` : "unknown";
    let location = locationMap.get(locationKey);
    if (!location) {
      location = { bucket: emptyBucket(), label: locationLabel(country, city) };
      locationMap.set(locationKey, location);
    }
    addToBucket(location.bucket, event);

    const deviceKey = event.device || "unknown";
    let device = deviceMap.get(deviceKey);
    if (!device) {
      device = { bucket: emptyBucket(), label: deviceLabel(deviceKey) };
      deviceMap.set(deviceKey, device);
    }
    addToBucket(device.bucket, event);

    const browserKey = event.browser || "Khác";
    let browser = browserMap.get(browserKey);
    if (!browser) {
      browser = { bucket: emptyBucket(), label: browserKey };
      browserMap.set(browserKey, browser);
    }
    addToBucket(browser.bucket, event);
  }
  const locations = sortedBuckets(locationMap);
  const devices = sortedBuckets(deviceMap, ["desktop", "mobile", "tablet", "unknown"]);
  const browsers = sortedBuckets(browserMap);

  /* Recent activity ---------------------------------------------------- */
  const recent: SummaryRecent[] = rangeEvents.slice(0, RECENT_LIMIT).map((event) => ({
    ts: event.ts,
    type: event.type,
    path: event.path ?? null,
    slug: event.slug ?? null,
    linkKind: event.linkKind ?? null,
    target: event.target ?? null,
    ref: event.type === "page_view" ? referrerLabel(event.ref || "direct") : null,
    device: event.device ? deviceLabel(event.device) : null,
    browser: event.browser ?? null,
    location: event.country || event.city ? locationLabel(event.country, event.city) : null,
  }));

  /* Exclusions + current device ---------------------------------------- */
  const toList = (record: Record<string, number>) =>
    Object.entries(record)
      .map(([id, addedAt]) => ({ id, addedAt: Number(addedAt) || 0 }))
      .sort((a, b) => b.addedAt - a.addedAt);

  const vid = input.current?.vid ?? null;
  const ip = input.current?.ip ?? null;
  const summary: TrafficSummary = {
    generatedAt: now,
    range,
    store,
    retention: RETENTION,
    totals,
    windows,
    firstAt,
    lastAt,
    online: onlineVids.size,
    chart,
    pages,
    projects: projectList,
    referrers,
    locations,
    devices,
    browsers,
    recent,
    exclusions: { vids: toList(exclusions.vids), ips: toList(exclusions.ips) },
    current: {
      vid,
      deviceExcluded: Boolean(vid && exclusions.vids[vid]),
      networkExcluded: Boolean(ip && exclusions.ips[ip]),
    },
  };

  return summary;
}
