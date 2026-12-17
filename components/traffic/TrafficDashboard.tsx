"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type {
  SummaryBucket,
  TrafficRange,
  TrafficStatus,
  TrafficSummary,
} from "@/lib/traffic/types";
import { TrafficChart } from "./TrafficChart";
import {
  describeRecent,
  EVENT_TAG,
  formatClock,
  formatDayKey,
  formatFullDateTime,
  formatNumber,
  formatRelative,
  formatShortClock,
  formatShortDateTime,
} from "./format";

type Phase = "loading" | "login" | "auth-setup" | "store-setup" | "ready" | "error";

const RANGES: { value: TrafficRange; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "30d", label: "30 ngày" },
  { value: "7d", label: "7 ngày" },
  { value: "today", label: "Hôm nay" },
];

const RANGE_LABEL: Record<TrafficRange, string> = {
  all: "tất cả thời gian",
  "30d": "30 ngày qua",
  "7d": "7 ngày qua",
  today: "hôm nay",
};

const WINDOWS: { key: "today" | "d7" | "d30" | "all"; label: string }[] = [
  { key: "today", label: "Hôm nay" },
  { key: "d7", label: "7 ngày" },
  { key: "d30", label: "30 ngày" },
  { key: "all", label: "Tất cả" },
];

const POLL_MS = 20_000;

/* --------------------------------------------------------------------------
   Small presentational helpers
   -------------------------------------------------------------------------- */

function GateFrame({ children, onLogout }: { children: ReactNode; onLogout?: () => void }) {
  return (
    <div className="tr-gate">
      <header className="tr-gate__top">
        <a className="tr-mark" href="/vi">
          TÂN<span>.</span>
        </a>
        <div className="tr-gate__top-right">
          <span className="tr-gate__tag mono">Traffic · riêng tư</span>
          {onLogout && (
            <button type="button" className="tr-btn tr-btn--ghost tr-btn--sm" onClick={onLogout}>
              Đăng xuất
            </button>
          )}
        </div>
      </header>
      <main className="tr-gate__body">{children}</main>
    </div>
  );
}

function BarList({
  items,
  empty = "Chưa có dữ liệu trong khoảng này.",
  tone = "ink",
}: {
  items: SummaryBucket[];
  empty?: string;
  tone?: "ink" | "accent";
}) {
  if (items.length === 0) return <p className="tr-empty">{empty}</p>;
  const max = Math.max(1, ...items.map((item) => Math.max(item.views, item.visitors)));
  return (
    <ul className={`tr-bars${tone === "accent" ? " tr-bars--accent" : ""}`}>
      {items.map((item) => (
        <li className="tr-bars__row" key={item.key}>
          <div className="tr-bars__head">
            <span className="tr-bars__label">{item.label}</span>
            <span className="tr-bars__value mono">
              {formatNumber(item.views)} lượt <span className="tr-dim">· {formatNumber(item.visitors)} người</span>
            </span>
          </div>
          <div className="tr-bars__track" aria-hidden="true">
            <span style={{ width: `${Math.max(2, (Math.max(item.views, item.visitors) / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function AuthSetup() {
  return (
    <>
      <p className="tr-eyebrow">Thiết lập ban đầu</p>
      <h1 className="tr-gate__title">
        Mở khoá bằng <em>một mã riêng.</em>
      </h1>
      <p className="tr-gate__lede">
        Bảng điều khiển chưa có mã truy cập. Đặt <code className="tr-code">TRAFFIC_ADMIN_KEY</code> một lần,
        sau đó mọi lượt mở đều cần mã này.
      </p>
      <div className="tr-gate__steps">
        <h2>Cách bật</h2>
        <ol>
          <li>
            Chạy local: thêm <code className="tr-code">TRAFFIC_ADMIN_KEY=&lt;mã dài tuỳ ý&gt;</code> vào{" "}
            <code className="tr-code">web/.env</code> rồi khởi động lại <code className="tr-code">npm run dev</code>.
          </li>
          <li>
            Trên Vercel: Project → Settings → Environment Variables, thêm{" "}
            <code className="tr-code">TRAFFIC_ADMIN_KEY</code> cùng giá trị rồi Redeploy.
          </li>
          <li>Tải lại trang này và đăng nhập bằng mã đó.</li>
        </ol>
      </div>
    </>
  );
}

function StoreSetup({ onLogout }: { onLogout: () => void }) {
  return (
    <>
      <p className="tr-eyebrow">Thiết lập ban đầu</p>
      <h1 className="tr-gate__title">
        Chưa có nơi <em>lưu lượt ghé.</em>
      </h1>
      <p className="tr-gate__lede">
        Mã truy cập đã đúng, nhưng kho dữ liệu chưa được nối. Chọn một trong hai cách dưới đây rồi
        tải lại trang này.
      </p>
      <div className="tr-gate__steps">
        <h2>Cách A — Upstash Redis (khuyến nghị cho bản live)</h2>
        <ol>
          <li>
            Vercel → Storage / Marketplace → <strong>Upstash for Redis</strong> (gói miễn phí) → Connect vào
            project portfolio.
          </li>
          <li>
            Vercel tự thêm <code className="tr-code">KV_REST_API_URL</code> +{" "}
            <code className="tr-code">KV_REST_API_TOKEN</code> (hoặc{" "}
            <code className="tr-code">UPSTASH_REDIS_REST_URL</code> +{" "}
            <code className="tr-code">UPSTASH_REDIS_REST_TOKEN</code>). Redeploy lại project.
          </li>
          <li>Lượt ghé được ghi cả khi máy bạn tắt.</li>
        </ol>
      </div>
      <div className="tr-gate__steps">
        <h2>Cách B — API local qua Cloudflare Tunnel (không cần thêm dịch vụ)</h2>
        <ol>
          <li>
            Trên Vercel đặt <code className="tr-code">API_ORIGIN=https://api.minhthu18.id.vn</code> và{" "}
            <code className="tr-code">TRAFFIC_ADMIN_KEY</code>.
          </li>
          <li>
            Trong <code className="tr-code">web/.env</code> đặt cùng giá trị{" "}
            <code className="tr-code">TRAFFIC_ADMIN_KEY</code>, rồi chạy{" "}
            <code className="tr-code">npm run dev:api</code> (khởi động lại để nạp route mới).
          </li>
          <li>Lưu ý: cách này chỉ nhận lượt ghé khi máy bạn đang bật API và tunnel.</li>
        </ol>
      </div>
      <div className="tr-gate__actions">
        <button type="button" className="tr-btn" onClick={() => window.location.reload()}>
          Đã cấu hình, tải lại
        </button>
        <button type="button" className="tr-btn tr-btn--ghost" onClick={onLogout}>
          Đăng xuất
        </button>
      </div>
    </>
  );
}

/* --------------------------------------------------------------------------
   Dashboard
   -------------------------------------------------------------------------- */

export function TrafficDashboard() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [status, setStatus] = useState<TrafficStatus | null>(null);
  const [summary, setSummary] = useState<TrafficSummary | null>(null);
  const [range, setRange] = useState<TrafficRange>("all");
  const [busy, setBusy] = useState(false);
  const [refreshError, setRefreshError] = useState(false);
  const [key, setKey] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [exclBusy, setExclBusy] = useState<string | null>(null);
  const [exclError, setExclError] = useState("");
  const seqRef = useRef(0);

  const refresh = useCallback(
    async (nextRange: TrafficRange, options?: { silent?: boolean }) => {
      const seq = ++seqRef.current;
      if (!options?.silent) setBusy(true);
      try {
        const response = await fetch(`/api/traffic/summary?range=${nextRange}`, {
          cache: "no-store",
          credentials: "same-origin",
          headers: { accept: "application/json" },
        });
        if (seq !== seqRef.current) return;
        if (response.status === 401) {
          setSummary(null);
          setPhase("login");
          return;
        }
        if (response.status === 503) {
          const body = (await response.json().catch(() => ({}))) as { error?: string };
          if (body.error === "STORE_NOT_CONFIGURED") {
            setSummary(null);
            setPhase("store-setup");
            return;
          }
          if (options?.silent) {
            setRefreshError(true);
            return;
          }
          setErrorMessage(
            "Không đọc được kho dữ liệu. Nếu đang dùng API local, hãy kiểm tra API và Cloudflare Tunnel còn chạy không.",
          );
          setPhase("error");
          return;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const body = (await response.json()) as TrafficSummary;
        if (seq !== seqRef.current) return;
        setSummary(body);
        setRefreshError(false);
        setPhase("ready");
      } catch {
        if (seq !== seqRef.current) return;
        if (options?.silent) {
          setRefreshError(true);
          return;
        }
        setErrorMessage("Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.");
        setPhase("error");
      } finally {
        if (seq === seqRef.current) setBusy(false);
      }
    },
    [],
  );

  const bootstrap = useCallback(async () => {
    setPhase("loading");
    setErrorMessage("");
    try {
      const response = await fetch("/api/traffic/status", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = (await response.json()) as TrafficStatus;
      setStatus(body);
      if (!body.authConfigured) {
        setPhase("auth-setup");
        return;
      }
      setRange("all");
      await refresh("all");
    } catch {
      setErrorMessage("Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.");
      setPhase("error");
    }
  }, [refresh]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  // Poll while the tab is visible so "đang trực tuyến" and the answer stay fresh.
  useEffect(() => {
    if (phase !== "ready") return;
    const tick = () => {
      if (document.visibilityState === "visible") void refresh(range, { silent: true });
    };
    const timer = window.setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [phase, range, refresh]);

  const changeRange = (next: TrafficRange) => {
    if (next === range) return;
    setRange(next);
    void refresh(next);
  };

  const onLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!key.trim() || loginBusy) return;
    setLoginBusy(true);
    setLoginError("");
    try {
      const response = await fetch("/api/traffic/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ key }),
      });
      if (response.ok) {
        setKey("");
        await refresh(range);
      } else if (response.status === 401) {
        setLoginError("Mã truy cập chưa đúng.");
      } else if (response.status === 429) {
        setLoginError("Sai quá nhiều lần. Đợi vài phút rồi thử lại.");
      } else if (response.status === 503) {
        setLoginError("Máy chủ chưa cấu hình TRAFFIC_ADMIN_KEY.");
      } else {
        setLoginError("Không mở được phiên. Thử lại.");
      }
    } catch {
      setLoginError("Không kết nối được máy chủ.");
    } finally {
      setLoginBusy(false);
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/traffic/auth", { method: "DELETE", credentials: "same-origin" });
    } catch {
      // Even if the request fails, lock the UI.
    }
    setSummary(null);
    setKey("");
    setPhase("login");
  };

  const modifyExclusion = async (payload: Record<string, string>) => {
    if (exclBusy) return;
    setExclBusy(payload.action + (payload.id ?? payload.kind ?? ""));
    setExclError("");
    try {
      const response = await fetch("/api/traffic/exclusions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        await refresh(range, { silent: true });
      } else if (response.status === 401) {
        setPhase("login");
      } else {
        setExclError("Không cập nhật được danh sách loại trừ. Thử lại.");
      }
    } catch {
      setExclError("Không cập nhật được danh sách loại trừ. Thử lại.");
    } finally {
      setExclBusy(null);
    }
  };

  /* ---------------------------------------------------------------------- */

  if (phase === "loading") {
    return (
      <GateFrame>
        <p className="tr-eyebrow">Traffic</p>
        <p className="tr-loading" role="status">
          Đang kiểm tra phiên…
        </p>
      </GateFrame>
    );
  }

  if (phase === "auth-setup") {
    return (
      <GateFrame>
        <AuthSetup />
      </GateFrame>
    );
  }

  if (phase === "store-setup") {
    return (
      <GateFrame onLogout={logout}>
        <StoreSetup onLogout={logout} />
      </GateFrame>
    );
  }

  if (phase === "error") {
    return (
      <GateFrame onLogout={logout}>
        <p className="tr-eyebrow">Mất kết nối</p>
        <h1 className="tr-gate__title">
          Không đọc được <em>dữ liệu.</em>
        </h1>
        <p className="tr-gate__lede" role="alert">
          {errorMessage}
        </p>
        <div className="tr-gate__actions">
          <button type="button" className="tr-btn" onClick={() => void bootstrap()}>
            Thử lại
          </button>
        </div>
      </GateFrame>
    );
  }

  if (phase === "login" || !summary) {
    return (
      <GateFrame>
        <p className="tr-eyebrow">Khu vực quan sát</p>
        <h1 className="tr-gate__title">
          Ai đã ghé qua <em>portfolio?</em>
        </h1>
        <p className="tr-gate__lede">
          Bảng điều khiển riêng ghi lại lượt ghé của khách, bỏ qua máy của bạn, bot và trình duyệt tự
          động. Nhập mã truy cập để mở.
        </p>
        <form className="tr-login" onSubmit={onLogin} noValidate>
          <label className="tr-label" htmlFor="tr-key">
            Mã truy cập
          </label>
          <div className="tr-login__row">
            <input
              id="tr-key"
              className="tr-input"
              type="password"
              name="key"
              value={key}
              onChange={(event) => setKey(event.target.value)}
              placeholder="TRAFFIC_ADMIN_KEY"
              autoComplete="current-password"
              autoFocus
              aria-invalid={loginError ? "true" : undefined}
              aria-describedby={loginError ? "tr-login-error" : undefined}
            />
            <button type="submit" className="tr-btn" disabled={loginBusy || !key.trim()}>
              {loginBusy ? "Đang mở…" : "Mở bảng điều khiển"}
            </button>
          </div>
          {loginError && (
            <p className="tr-error" id="tr-login-error" role="alert">
              {loginError}
            </p>
          )}
        </form>
        <p className="tr-gate__hint">
          Đăng nhập trên trình duyệt bạn thường dùng: trình duyệt này được đánh dấu là chủ và tự động
          không bị tính vào số liệu. Lượt ghé trên localhost cũng không bao giờ được tính.
        </p>
      </GateFrame>
    );
  }

  /* ------------------------------ Ready -------------------------------- */

  const { totals, windows, current, exclusions } = summary;
  const hasExclusions = exclusions.vids.length > 0 || exclusions.ips.length > 0;
  const maxProject = Math.max(
    1,
    ...summary.projects.map((project) => project.opens + project.clicks),
  );

  return (
    <div className="tr-app">
      <header className="tr-top">
        <div className="tr-top__brand">
          <a className="tr-mark" href="/vi" aria-label="Về portfolio">
            TÂN<span>.</span>
          </a>
          <span className="tr-top__sep" aria-hidden="true">
            /
          </span>
          <span className="tr-top__label mono">Traffic · quan sát truy cập</span>
        </div>
        <div className="tr-top__right">
          <span className={`tr-live${summary.online > 0 ? " is-on" : ""}`} aria-live="polite">
            <i aria-hidden="true" />
            {summary.online > 0 ? `${summary.online} đang trực tuyến` : "Không có ai trực tuyến"}
          </span>
          <span className="tr-updated mono">Cập nhật {formatClock(summary.generatedAt)}</span>
          <button type="button" className="tr-btn tr-btn--ghost tr-btn--sm" onClick={logout}>
            Đăng xuất
          </button>
        </div>
      </header>

      <main className="tr-main">
        {summary.store === "api" && (
          <div className="tr-note tr-note--warn" role="status">
            <p>
              <strong>Đang lưu qua API local (Cloudflare Tunnel).</strong> Lượt ghé chỉ được ghi khi máy
              bạn chạy <code className="tr-code">npm run dev:api</code>. Nối thêm Upstash Redis trong Vercel
              để không mất lượt khi tắt máy — chi tiết ở phần Máy của bạn.
            </p>
          </div>
        )}
        {summary.store === "file" && (
          <div className="tr-note" role="status">
            <p>
              <strong>Chế độ local.</strong> Dữ liệu đang ghi vào{" "}
              <code className="tr-code">web/server/data/traffic/</code>. Trên bản live hãy nối Upstash Redis
              hoặc API local.
            </p>
          </div>
        )}
        {refreshError && (
          <div className="tr-note tr-note--warn" role="status">
            <p>Không làm mới được — đang hiển thị dữ liệu gần nhất.</p>
          </div>
        )}

        <section className="tr-hero" aria-labelledby="tr-answer-title">
          <p className="tr-eyebrow">Ngoài bạn</p>
          <h1 className="tr-hero__answer" id="tr-answer-title">
            <span className="tr-hero__num">{formatNumber(totals.visitors)}</span>{" "}
            {totals.visitors === 1 ? "người đã ghé" : "người đã ghé"} portfolio.
          </h1>
          {windows.all.visitors === 0 ? (
            <p className="tr-hero__sub">
              Chưa có ai ngoài bạn ghé qua kể từ khi bật theo dõi. Chỉ cần gửi link portfolio, lượt ghé của
              người khác sẽ xuất hiện ở đây.
            </p>
          ) : (
            <p className="tr-hero__sub">
              <b>{formatNumber(totals.views)}</b> lượt xem · <b>{formatNumber(totals.sessions)}</b> phiên
              {summary.lastAt !== null && (
                <>
                  {" "}
                  · lần gần nhất <b>{formatRelative(summary.lastAt, summary.generatedAt)}</b>
                </>
              )}
              {summary.firstAt !== null && (
                <> · theo dõi từ {formatShortDateTime(summary.firstAt)}</>
              )}
              . Đã bỏ qua máy của bạn và bot.
            </p>
          )}
        </section>

        <section className="tr-windows" aria-label="Tóm tắt theo mốc thời gian">
          {WINDOWS.map((item) => {
            const stats = windows[item.key];
            return (
              <div className="tr-window" key={item.key}>
                <span className="tr-window__label mono">{item.label}</span>
                <span className="tr-window__value">{formatNumber(stats.visitors)}</span>
                <span className="tr-window__meta">
                  người · {formatNumber(stats.views)} lượt xem
                </span>
              </div>
            );
          })}
        </section>

        <div className="tr-tabs">
          <div className="tr-tabs__group" role="group" aria-label="Khoảng thời gian">
            {RANGES.map((item) => (
              <button
                key={item.value}
                type="button"
                className="tr-tab"
                aria-pressed={range === item.value}
                onClick={() => changeRange(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="tr-tabs__hint">
            {busy ? "Đang tải…" : `Đang xem: ${RANGE_LABEL[range]} · tự làm mới mỗi 20 giây`}
          </span>
        </div>

        <section className="tr-panel" aria-labelledby="tr-chart-title">
          <div className="tr-panel__head">
            <div>
              <p className="tr-eyebrow">Lưu lượng</p>
              <h2 className="tr-panel__title" id="tr-chart-title">
                {summary.chart.mode === "hour" ? "Lượt ghé theo giờ · hôm nay" : "Lượt ghé theo ngày"}
              </h2>
            </div>
            <span className="tr-panel__meta">giờ Việt Nam (UTC+7)</span>
          </div>
          <TrafficChart mode={summary.chart.mode} points={summary.chart.points} rangeLabel={RANGE_LABEL[range]} />
        </section>

        <section className="tr-block" aria-labelledby="tr-projects-title">
          <div className="tr-panel__head">
            <div>
              <p className="tr-eyebrow">Bốn dự án</p>
              <h2 className="tr-panel__title" id="tr-projects-title">
                Dự án được quan tâm
              </h2>
            </div>
            <span className="tr-panel__meta">{RANGE_LABEL[range]}</span>
          </div>
          <div className="tr-projects">
            {summary.projects.map((project) => {
              const total = project.opens + project.clicks;
              return (
                <article className="tr-project" key={project.slug}>
                  <header className="tr-project__head">
                    <h3 className="tr-project__name">{project.name}</h3>
                    <span className="tr-project__total mono">{formatNumber(total)} tương tác</span>
                  </header>
                  <dl className="tr-project__stats">
                    <div>
                      <dt>Mở chi tiết</dt>
                      <dd>{formatNumber(project.opens)}</dd>
                    </div>
                    <div>
                      <dt>Xem live</dt>
                      <dd>{formatNumber(project.live)}</dd>
                    </div>
                    <div>
                      <dt>GitHub</dt>
                      <dd>{formatNumber(project.repo)}</dd>
                    </div>
                    <div>
                      <dt>Người xem</dt>
                      <dd>{formatNumber(project.visitors)}</dd>
                    </div>
                  </dl>
                  <div className="tr-bars__track tr-bars--accent" aria-hidden="true">
                    <span style={{ width: `${Math.max(total > 0 ? 2 : 0, (total / maxProject) * 100)}%` }} />
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <div className="tr-grid-2">
          <section className="tr-panel" aria-labelledby="tr-pages-title">
            <div className="tr-panel__head">
              <div>
                <p className="tr-eyebrow">Trang</p>
                <h2 className="tr-panel__title" id="tr-pages-title">
                  Trang được xem
                </h2>
              </div>
              <span className="tr-panel__meta">lượt xem · người</span>
            </div>
            <BarList items={summary.pages} />
          </section>

          <section className="tr-panel" aria-labelledby="tr-sources-title">
            <div className="tr-panel__head">
              <div>
                <p className="tr-eyebrow">Nguồn</p>
                <h2 className="tr-panel__title" id="tr-sources-title">
                  Người ta đến từ đâu
                </h2>
              </div>
              <span className="tr-panel__meta">lượt xem · người</span>
            </div>
            <BarList items={summary.referrers} tone="accent" />
          </section>
        </div>

        <div className="tr-grid-2">
          <section className="tr-panel" aria-labelledby="tr-locations-title">
            <div className="tr-panel__head">
              <div>
                <p className="tr-eyebrow">Khu vực</p>
                <h2 className="tr-panel__title" id="tr-locations-title">
                  Vị trí người xem
                </h2>
              </div>
              <span className="tr-panel__meta">theo IP của Vercel</span>
            </div>
            <BarList items={summary.locations} />
          </section>

          <section className="tr-panel" aria-labelledby="tr-tech-title">
            <div className="tr-panel__head">
              <div>
                <p className="tr-eyebrow">Thiết bị</p>
                <h2 className="tr-panel__title" id="tr-tech-title">
                  Thiết bị &amp; trình duyệt
                </h2>
              </div>
            </div>
            <div className="tr-split">
              <div className="tr-split__col">
                <h3 className="tr-subhead">Thiết bị</h3>
                <BarList items={summary.devices} />
              </div>
              <div className="tr-split__col">
                <h3 className="tr-subhead">Trình duyệt</h3>
                <BarList items={summary.browsers} />
              </div>
            </div>
          </section>
        </div>

        <section className="tr-panel" aria-labelledby="tr-recent-title">
          <div className="tr-panel__head">
            <div>
              <p className="tr-eyebrow">Nhật ký</p>
              <h2 className="tr-panel__title" id="tr-recent-title">
                Lượt ghé gần đây
              </h2>
            </div>
            <span className="tr-panel__meta">
              {summary.recent.length > 0 ? `mới nhất ${summary.recent.length} hoạt động` : RANGE_LABEL[range]}
            </span>
          </div>
          {summary.recent.length === 0 ? (
            <p className="tr-empty">Chưa có hoạt động nào trong khoảng này.</p>
          ) : (
            <div className="tr-table-wrap">
              <table className="tr-table">
                <caption className="visually-hidden">Các hoạt động gần đây trên portfolio</caption>
                <thead>
                  <tr>
                    <th scope="col">Thời gian</th>
                    <th scope="col">Hoạt động</th>
                    <th scope="col">Chi tiết</th>
                    <th scope="col">Khu vực</th>
                    <th scope="col" className="tr-hide-md">
                      Nguồn
                    </th>
                    <th scope="col" className="tr-hide-md">
                      Thiết bị
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recent.map((item, index) => (
                    <tr key={`${item.ts}-${index}`}>
                      <td>
                        <time dateTime={new Date(item.ts).toISOString()} title={formatFullDateTime(item.ts)}>
                          {formatRelative(item.ts, summary.generatedAt)}
                        </time>
                        <span className="tr-table__sub mono">{formatShortClock(item.ts)}</span>
                      </td>
                      <td>
                        <span className={`tr-tag tr-tag--${item.type}`}>{EVENT_TAG[item.type]}</span>
                      </td>
                      <td>{describeRecent(item, summary.projects)}</td>
                      <td>{item.location ?? <span className="tr-dim">—</span>}</td>
                      <td className="tr-hide-md">{item.ref ?? <span className="tr-dim">—</span>}</td>
                      <td className="tr-hide-md">
                        {item.device ? (
                          <>
                            {item.browser ?? "Khác"}
                            <span className="tr-dim"> · {item.device}</span>
                          </>
                        ) : (
                          <span className="tr-dim">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="tr-panel tr-owner" aria-labelledby="tr-owner-title">
          <div className="tr-panel__head">
            <div>
              <p className="tr-eyebrow">Máy của bạn</p>
              <h2 className="tr-panel__title" id="tr-owner-title">
                Loại trừ lượt ghé của chính bạn
              </h2>
            </div>
            <span className="tr-panel__meta">không tính vào số liệu</span>
          </div>
          <p className="tr-owner__text">
            Khi bạn đăng nhập ở đây, trình duyệt này được đánh dấu là chủ và mọi lượt ghé sau đó không
            được tính. Lượt xem trước lúc đăng nhập có thể ẩn khỏi số liệu bằng nút bên dưới.
          </p>
          <div className="tr-owner__grid">
            <div className="tr-owner__card">
              <h3>Thiết bị này</h3>
              <p className="tr-owner__state">
                {current.deviceExcluded
                  ? "Đã loại trừ — mọi lượt ghé ghi từ thiết bị này bị ẩn."
                  : current.vid
                    ? "Chưa ẩn khỏi số liệu đã ghi. Bấm để loại trừ thiết bị này."
                    : "Chưa có mã thiết bị trong trình duyệt."}
              </p>
              <button
                type="button"
                className="tr-btn tr-btn--ghost"
                disabled={!current.vid || current.deviceExcluded || exclBusy !== null}
                onClick={() => void modifyExclusion({ action: "add-device" })}
              >
                {exclBusy === "add-device" ? "Đang lưu…" : "Loại trừ thiết bị này"}
              </button>
            </div>
            <div className="tr-owner__card">
              <h3>Mạng hiện tại</h3>
              <p className="tr-owner__state">
                {current.networkExcluded
                  ? "Đã loại trừ — mọi lượt ghé từ mạng này bị ẩn."
                  : "Chưa loại trừ mạng này. Dùng khi bạn mở portfolio từ trình duyệt khác trên cùng Wi-Fi."}
              </p>
              <button
                type="button"
                className="tr-btn tr-btn--ghost"
                disabled={current.networkExcluded || exclBusy !== null}
                onClick={() => void modifyExclusion({ action: "add-network" })}
              >
                {exclBusy === "add-network" ? "Đang lưu…" : "Loại trừ mạng này"}
              </button>
            </div>
          </div>
          {exclError && (
            <p className="tr-error" role="alert">
              {exclError}
            </p>
          )}
          {hasExclusions && (
            <div className="tr-excluded">
              <h3>Đang loại trừ</h3>
              <ul>
                {exclusions.vids.map((item) => (
                  <li key={`vid-${item.id}`}>
                    <span className="tr-excluded__kind mono">Thiết bị</span>
                    <span className="tr-excluded__id mono">{item.id.slice(0, 8)}…</span>
                    <span className="tr-dim">từ {formatShortDateTime(item.addedAt)}</span>
                    <button
                      type="button"
                      className="tr-linkbtn"
                      disabled={exclBusy !== null}
                      onClick={() => void modifyExclusion({ action: "remove", kind: "vid", id: item.id })}
                    >
                      Bỏ loại trừ
                    </button>
                  </li>
                ))}
                {exclusions.ips.map((item) => (
                  <li key={`ip-${item.id}`}>
                    <span className="tr-excluded__kind mono">Mạng</span>
                    <span className="tr-excluded__id mono">#{item.id.slice(0, 8)}</span>
                    <span className="tr-dim">từ {formatShortDateTime(item.addedAt)}</span>
                    <button
                      type="button"
                      className="tr-linkbtn"
                      disabled={exclBusy !== null}
                      onClick={() => void modifyExclusion({ action: "remove", kind: "ip", id: item.id })}
                    >
                      Bỏ loại trừ
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="tr-owner__fine">
            Lượt ghé trên localhost không bao giờ được tính. Bot, trình duyệt tự động, Do Not Track và
            Global Privacy Control cũng bị bỏ qua. IP chỉ được lưu dưới dạng băm một chiều; dữ liệu giữ tối
            đa {formatNumber(summary.retention)} hoạt động gần nhất. Cần thêm dịch vụ lưu trữ khi chạy live:
            xem hướng dẫn trong <code className="tr-code">docs/traffic.md</code>.
          </p>
        </section>

        <footer className="tr-foot">
          <span>Portfolio · Trần Duy Tân</span>
          <span>
            {summary.store === "redis"
              ? "Kho dữ liệu: Upstash Redis"
              : summary.store === "api"
                ? "Kho dữ liệu: API local"
                : "Kho dữ liệu: tệp cục bộ"}
          </span>
        </footer>
      </main>
    </div>
  );
}
