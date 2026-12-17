import type { SummaryRecent, TrafficEventType, TrafficLinkKind } from "@/lib/traffic/types";

const TZ = "Asia/Ho_Chi_Minh";

const numberFormat = new Intl.NumberFormat("vi-VN");
const clockFormat = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});
const shortClockFormat = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const shortDate = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TZ,
  day: "2-digit",
  month: "2-digit",
});
const shortDateTimeFormat = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TZ,
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const fullDateTimeFormat = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TZ,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

export function formatClock(ts: number): string {
  return clockFormat.format(ts);
}

export function formatShortClock(ts: number): string {
  return shortClockFormat.format(ts);
}

export function formatShortDateTime(ts: number): string {
  return shortDateTimeFormat.format(ts);
}

export function formatFullDateTime(ts: number): string {
  return fullDateTimeFormat.format(ts);
}

/** "2026-12-17" -> "17/12" */
export function formatDayKey(key: string): string {
  const parts = key.split("-");
  return parts.length === 3 ? `${parts[2]}/${parts[1]}` : key;
}

export function formatRelative(ts: number, now = Date.now()): string {
  const diff = Math.max(0, now - ts);
  if (diff < 45_000) return "vừa xong";
  if (diff < 3_600_000) return `${Math.max(1, Math.round(diff / 60_000))} phút trước`;
  if (diff < 86_400_000) return `${Math.round(diff / 3_600_000)} giờ trước`;
  if (diff < 7 * 86_400_000) return `${Math.round(diff / 86_400_000)} ngày trước`;
  return shortDate.format(ts);
}

export const EVENT_TAG: Record<TrafficEventType, string> = {
  page_view: "Xem trang",
  project_open: "Mở dự án",
  outbound_click: "Bấm liên kết",
  contact_submit: "Liên hệ",
};

const PAGE_NAMES: Record<string, string> = {
  "/vi": "Trang chủ · VI",
  "/en": "Trang chủ · EN",
  "/vi/projects": "Dự án · VI",
  "/en/projects": "Dự án · EN",
};

function linkLabel(kind: TrafficLinkKind | string | null): string {
  if (kind === "repo") return "GitHub";
  if (kind === "live") return "Xem trực tiếp";
  return "Liên kết ngoài";
}

export function describeRecent(
  item: SummaryRecent,
  projects: { slug: string; name: string }[],
): string {
  const name = item.slug ? (projects.find((project) => project.slug === item.slug)?.name ?? item.slug) : null;
  switch (item.type) {
    case "page_view":
      return PAGE_NAMES[item.path ?? ""] ?? item.path ?? "Trang";
    case "project_open":
      return name ? `${name} · mở hộp thoại chi tiết` : "Dự án";
    case "outbound_click": {
      const kind = linkLabel(item.linkKind);
      if (name) return `${name} · ${kind}`;
      return item.target ? `${kind} · ${item.target}` : kind;
    }
    case "contact_submit":
      return "Gửi biểu mẫu liên hệ";
    default:
      return "Hoạt động";
  }
}
