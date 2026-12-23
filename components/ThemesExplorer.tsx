"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Theme = {
  slug: string;
  name: string;
  category: string;
  description: string;
  author: string;
  previewUrl: string;
  thumbnailUrl: string;
};

export function ThemesExplorer({ themes }: { themes: Theme[] }) {
  const pageSize = 20;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const categories = useMemo(
    () => [...new Set(themes.map((theme) => theme.category))].sort((a, b) => a.localeCompare(b)),
    [themes],
  );
  const filteredThemes = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return themes.filter((theme) => {
      const matchesCategory = category === "all" || theme.category === category;
      const matchesQuery =
        !normalizedQuery ||
        `${theme.name} ${theme.category} ${theme.description}`.toLocaleLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [category, query, themes]);
  const pageCount = Math.max(1, Math.ceil(filteredThemes.length / pageSize));
  const visibleThemes = filteredThemes.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage(1);
  }, [category, query]);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  return (
    <>
      <div className="theme-toolbar" aria-label="Bộ lọc theme">
        <label className="theme-search">
          <span>Tìm theme</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tên, ngành nghề..."
          />
        </label>
        <label className="theme-filter">
          <span>Ngành</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">Tất cả ngành ({themes.length})</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item} ({themes.filter((theme) => theme.category === item).length})
              </option>
            ))}
          </select>
        </label>
        <p className="theme-result-count">
          Hiển thị {filteredThemes.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filteredThemes.length)} / {filteredThemes.length}
        </p>
      </div>

      <section className="theme-grid" aria-label="Danh sách theme">
        {visibleThemes.map((theme, index) => (
          <article className="theme-card" key={theme.slug}>
            <Link className="theme-card__preview" href={`/themes/${theme.slug}`}>
              <img src={theme.thumbnailUrl} alt={`Preview ${theme.name}`} loading={index < 4 ? "eager" : "lazy"} />
              <span className="theme-card__open">Xem live →</span>
            </Link>
            <div className="theme-card__body">
              <p className="theme-card__category">{theme.category}</p>
              <h2>{theme.name}</h2>
              <p>{theme.description}</p>
            </div>
          </article>
        ))}
      </section>
      {filteredThemes.length === 0 && <p className="theme-empty">Không tìm thấy theme phù hợp.</p>}
      {filteredThemes.length > 0 && pageCount > 1 && (
        <nav className="theme-pagination" aria-label="Phân trang theme">
          <button type="button" onClick={() => setPage((value) => value - 1)} disabled={page === 1}>
            ← Trước
          </button>
          <div className="theme-pagination__pages">
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
              <button
                type="button"
                key={pageNumber}
                className={pageNumber === page ? "is-active" : undefined}
                aria-current={pageNumber === page ? "page" : undefined}
                onClick={() => setPage(pageNumber)}
              >
                {String(pageNumber).padStart(2, "0")}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setPage((value) => value + 1)} disabled={page === pageCount}>
            Sau →
          </button>
        </nav>
      )}
    </>
  );
}
