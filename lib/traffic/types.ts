export type TrafficEventType = "page_view" | "project_open" | "outbound_click" | "contact_submit";

export type TrafficLinkKind = "live" | "repo" | "other";

export type TrafficEvent = {
  id: string;
  ts: number;
  type: TrafficEventType;
  vid: string;
  sid: string;
  /** Salted one-way hash of the client IP — never the raw address. */
  ip: string;
  path?: string;
  slug?: string;
  linkKind?: TrafficLinkKind;
  target?: string;
  ref?: string;
  device?: string;
  browser?: string;
  os?: string;
  country?: string;
  region?: string;
  city?: string;
};

export type Exclusions = {
  vids: Record<string, number>;
  ips: Record<string, number>;
};

export type StoreKind = "redis" | "api" | "file" | "none";

export type TrafficRange = "today" | "7d" | "30d" | "all";

export type WindowStats = { visitors: number; views: number };

export type SummaryBucket = {
  key: string;
  label: string;
  visitors: number;
  views: number;
};

export type SummaryProject = {
  slug: string;
  name: string;
  visitors: number;
  opens: number;
  live: number;
  repo: number;
  clicks: number;
};

export type SummaryRecent = {
  ts: number;
  type: TrafficEventType;
  path: string | null;
  slug: string | null;
  linkKind: string | null;
  target: string | null;
  ref: string | null;
  device: string | null;
  browser: string | null;
  location: string | null;
};

export type TrafficSummary = {
  generatedAt: number;
  range: TrafficRange;
  store: StoreKind;
  retention: number;
  totals: WindowStats & { sessions: number; opens: number; clicks: number; contacts: number };
  windows: { today: WindowStats; d7: WindowStats; d30: WindowStats; all: WindowStats };
  firstAt: number | null;
  lastAt: number | null;
  online: number;
  chart: { mode: "hour" | "day"; points: { key: string; visitors: number; views: number }[] };
  pages: SummaryBucket[];
  projects: SummaryProject[];
  referrers: SummaryBucket[];
  locations: SummaryBucket[];
  devices: SummaryBucket[];
  browsers: SummaryBucket[];
  recent: SummaryRecent[];
  exclusions: {
    vids: { id: string; addedAt: number }[];
    ips: { id: string; addedAt: number }[];
  };
  current: { vid: string | null; deviceExcluded: boolean; networkExcluded: boolean };
};

export type TrafficStatus = {
  authConfigured: boolean;
  store: StoreKind;
  persistent: boolean;
  retention: number;
};
