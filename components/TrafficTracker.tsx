"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track, trackPageView } from "@/lib/traffic/client";

/**
 * Mounted once in the public locale layout.
 * Counts page views on every client navigation and outbound link clicks
 * (with the project slug when the link sits inside a project block).
 */
export function TrafficTracker() {
  const pathname = usePathname();

  useEffect(() => {
    trackPageView();
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      const target = event.target as Element | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.closest("[data-track-ignore]")) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.protocol !== "http:" && url.protocol !== "https:") return;
      if (url.origin === window.location.origin) return;

      const slug =
        anchor.dataset.projectSlug ||
        anchor.closest("[data-project-slug]")?.getAttribute("data-project-slug") ||
        undefined;
      const declared = anchor.dataset.linkKind;
      const linkKind =
        declared === "live" || declared === "repo"
          ? declared
          : slug
            ? url.hostname.replace(/^www\./, "") === "github.com"
              ? "repo"
              : "live"
            : "other";

      track("outbound_click", {
        slug,
        linkKind,
        target: url.hostname.replace(/^www\./, "").toLowerCase(),
        beacon: true,
      });
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
