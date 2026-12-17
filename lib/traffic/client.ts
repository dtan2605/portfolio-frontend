/**
 * First-party traffic beacon for the portfolio.
 * Fire-and-forget: analytics must never throw, block navigation or delay the UI.
 */

export type TrackType = "page_view" | "project_open" | "outbound_click" | "contact_submit";
export type TrackLinkKind = "live" | "repo" | "other";

export type TrackOptions = {
  path?: string;
  ref?: string;
  slug?: string;
  linkKind?: TrackLinkKind;
  target?: string;
  /** Use navigator.sendBeacon so the request survives an outbound navigation. */
  beacon?: boolean;
};

const ENDPOINT = "/api/traffic/event";
const VID_COOKIE = "pf_vid";
const VID_MAX_AGE = 2 * 365 * 24 * 60 * 60;
const SESSION_KEY = "pf_sid";
const SEEN_KEY = "pf_seen";

function validId(value: string | null | undefined): value is string {
  return Boolean(value && /^[A-Za-z0-9_-]{8,72}$/.test(value));
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  const row = document.cookie.split("; ").find((item) => item.startsWith(prefix));
  if (!row) return null;
  try {
    return decodeURIComponent(row.slice(prefix.length));
  } catch {
    return null;
  }
}

function writeCookie(name: string, value: string, maxAge: number): void {
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
}

function newId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  } catch {
    // Fall through to the Math.random id below.
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function getVisitorId(): string {
  if (typeof document === "undefined") return "";
  const existing = readCookie(VID_COOKIE);
  if (validId(existing)) return existing;
  const next = newId();
  writeCookie(VID_COOKIE, next, VID_MAX_AGE);
  return next;
}

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (validId(existing)) return existing;
    const next = newId();
    window.sessionStorage.setItem(SESSION_KEY, next);
    return next;
  } catch {
    return newId();
  }
}

function optedOut(): boolean {
  if (typeof navigator === "undefined") return true;
  // Automated browsers (Lighthouse, Playwright, Selenium) are not real visitors.
  if (navigator.webdriver === true) return true;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  if (nav.doNotTrack === "1" || nav.msDoNotTrack === "1") return true;
  if (nav.globalPrivacyControl === true) return true;
  return false;
}

let lastPageKey = "";
let lastPageAt = 0;

function post(payload: Record<string, string>, beacon: boolean): void {
  const body = JSON.stringify(payload);
  try {
    if (beacon && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(ENDPOINT, blob)) return;
    }
    void fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      credentials: "same-origin",
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Never let telemetry surface as a page error.
  }
}

export function track(type: TrackType, options: TrackOptions = {}): void {
  if (typeof window === "undefined" || optedOut()) return;
  const vid = getVisitorId();
  const sid = getSessionId();
  if (!vid || !sid) return;

  const payload: Record<string, string> = { type, vid, sid };
  if (options.path) payload.path = options.path;
  if (options.ref !== undefined) payload.ref = options.ref;
  if (options.slug) payload.slug = options.slug;
  if (options.linkKind) payload.linkKind = options.linkKind;
  if (options.target) payload.target = options.target;

  if (type === "page_view") {
    // React strict mode / fast refresh can run the effect twice for one navigation.
    const key = `${options.path ?? ""}|${options.ref ?? ""}`;
    const now = Date.now();
    if (key === lastPageKey && now - lastPageAt < 1200) return;
    lastPageKey = key;
    lastPageAt = now;
  }

  post(payload, options.beacon === true);
}

/** Call once per pathname change. Sends the external referrer only on the first page of a session. */
export function trackPageView(): void {
  if (typeof window === "undefined" || optedOut()) return;
  let first = true;
  try {
    first = !window.sessionStorage.getItem(SEEN_KEY);
  } catch {
    first = true;
  }
  let ref: string | undefined;
  if (first) {
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Ignore storage failures (private mode).
    }
    if (document.referrer) ref = document.referrer;
  }
  track("page_view", { path: window.location.pathname, ref });
}
