"use client";

import { formatDayKey } from "./format";

type Point = { key: string; visitors: number; views: number };

type Props = {
  mode: "hour" | "day";
  points: Point[];
  rangeLabel: string;
};

export function TrafficChart({ mode, points, rangeLabel }: Props) {
  const max = Math.max(1, ...points.map((point) => Math.max(point.visitors, point.views)));
  const totalVisitors = points.reduce((sum, point) => sum + point.visitors, 0);
  const totalViews = points.reduce((sum, point) => sum + point.views, 0);
  const hasData = points.some((point) => point.visitors > 0 || point.views > 0);
  const labelEvery =
    mode === "hour" ? 3 : points.length > 14 ? Math.ceil(points.length / 10) : 1;

  const describe = (key: string) => (mode === "hour" ? `${key}:00` : formatDayKey(key));

  return (
    <figure className="tr-chart">
      <div className="tr-chart__legend mono">
        <span>
          <i className="tr-swatch tr-swatch--views" aria-hidden="true" />
          Lượt xem
        </span>
        <span>
          <i className="tr-swatch tr-swatch--visitors" aria-hidden="true" />
          Người ghé (khác nhau)
        </span>
        {hasData && <span className="tr-chart__max">cao nhất {max}</span>}
      </div>

      {!hasData ? (
        <p className="tr-empty">Chưa có lượt ghé nào trong khoảng này.</p>
      ) : (
        <>
          <div className="tr-chart__scroll">
            <div
              className="tr-chart__plot"
              role="img"
              aria-label={`Biểu đồ ${rangeLabel}: ${totalVisitors} người ghé, ${totalViews} lượt xem`}
            >
              {points.map((point, index) => {
                const showLabel = index === 0 || index === points.length - 1 || index % labelEvery === 0;
                return (
                  <div
                    className="tr-col"
                    key={point.key}
                    title={`${describe(point.key)} · ${point.visitors} người · ${point.views} lượt xem`}
                  >
                    <div className="tr-col__bars">
                      <span
                        className="tr-bar tr-bar--views"
                        style={{ height: `${(point.views / max) * 100}%` }}
                      />
                      <span
                        className="tr-bar tr-bar--visitors"
                        style={{ height: `${(point.visitors / max) * 100}%` }}
                      />
                    </div>
                    <span className="tr-col__label mono" aria-hidden="true">
                      {showLabel ? describe(point.key) : "\u00a0"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <details className="tr-chart__data">
            <summary className="mono">Xem bảng số liệu</summary>
            <div className="tr-chart__table-wrap">
              <table className="tr-table tr-table--compact">
                <caption className="visually-hidden">Số liệu biểu đồ {rangeLabel}</caption>
                <thead>
                  <tr>
                    <th scope="col">{mode === "hour" ? "Giờ" : "Ngày"}</th>
                    <th scope="col">Người ghé</th>
                    <th scope="col">Lượt xem</th>
                  </tr>
                </thead>
                <tbody>
                  {points.map((point) => (
                    <tr key={point.key}>
                      <td className="mono">{describe(point.key)}</td>
                      <td className="mono">{point.visitors}</td>
                      <td className="mono">{point.views}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </figure>
  );
}
