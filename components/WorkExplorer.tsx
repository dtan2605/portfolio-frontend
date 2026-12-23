"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Category, Project } from "@/lib/projects";
import { ProjectThumb } from "./ProjectThumb";
import { ProjectDialog } from "./ProjectDialog";
import { ArrowRight, ArrowUpRight, SearchIcon } from "./Icons";

type Props = {
  locale: Locale;
  dict: Dictionary;
  initialProjects: Project[];
  categories: Category[];
};

export function WorkExplorer({ locale, dict, initialProjects, categories }: Props) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<Project | null>(null);
  const [attempt, setAttempt] = useState(0);
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(false);
      try {
        const params = new URLSearchParams();
        if (category !== "all") params.set("category", category);
        if (query.trim()) params.set("q", query.trim());
        const response = await fetch(`/api/projects?${params.toString()}`, {
          signal: controller.signal,
          headers: { accept: "application/json" },
        });
        if (!response.ok) throw new Error(String(response.status));
        const body = (await response.json()) as { projects: Project[] };
        setProjects(body.projects);
      } catch (cause) {
        if ((cause as Error).name === "AbortError") return;
        setError(true);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [category, query, attempt]);

  const reset = () => {
    setCategory("all");
    setQuery("");
  };

  const counts = projects.length;
  const countLabel =
    counts === 1 ? dict.work.countOne : dict.work.count.replace("{n}", String(counts));

  return (
    <>
      <div className="container toolbar">
        <div className="chips" role="group" aria-label={dict.work.filterLabel}>
          <button
            type="button"
            className="chip"
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
          >
            {dict.work.all}
          </button>
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chip"
              aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              {item.label[locale]}
            </button>
          ))}
        </div>

        <div className="search">
          <label className="visually-hidden" htmlFor="project-search">
            {dict.work.search}
          </label>
          <SearchIcon />
          <input
            id="project-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={dict.work.searchPlaceholder}
            autoComplete="off"
          />
        </div>
      </div>

      <div className="container result-bar">
        <p aria-live="polite" aria-atomic="true" className="mono">
          {loading ? dict.work.loading : countLabel}
        </p>
        {(category !== "all" || query) && (
          <button type="button" className="arrow-link" onClick={reset} style={{ fontSize: "0.875rem" }}>
            {dict.work.reset}
          </button>
        )}
      </div>

      {error && (
        <div className="container">
          <div className="state" role="alert">
            <p className="state__title">{dict.work.error}</p>
            <p>{locale === "vi" ? "Máy chủ API có thể chưa chạy." : "The API server may not be running."}</p>
            <div className="state__actions">
              <button
                type="button"
                className="button button--ghost"
                onClick={() => setAttempt((value) => value + 1)}
              >
                {dict.work.retry}
              </button>
            </div>
          </div>
        </div>
      )}

      {loading && projects.length === 0 ? (
        <div className="container skeleton-grid" aria-hidden="true">
          <div className="skeleton" />
          <div className="skeleton" />
          <div className="skeleton" />
        </div>
      ) : projects.length === 0 ? (
        <div className="container">
          <div className="state">
            <p className="state__title">{dict.work.empty}</p>
            <div className="state__actions">
              <button type="button" className="button button--ghost" onClick={reset}>
                {dict.work.reset}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="project-grid" aria-busy={loading} style={{ opacity: loading ? 0.6 : 1 }}>
          {projects.map((project) => {
            const label =
              categories.find((item) => item.id === project.category)?.label[locale] ?? project.category;
            return (
              <article className="project-card" key={project.slug} id={project.slug}>
                <button
                  type="button"
                  className="project-card__media"
                  onClick={() => setSelected(project)}
                >
                  <ProjectThumb project={project} locale={locale} className="project-card__image" />
                  <span className="project-card__index mono">{project.index}</span>
                  <span className="project-card__badge">
                    {label} · {project.year}
                  </span>
                  <span className="project-card__open">
                    {dict.work.open}
                    <ArrowUpRight size={14} />
                  </span>
                </button>

                <div className="project-card__body">
                  <div className="project-card__top">
                    <span className="project-card__num mono">{project.index}</span>
                    <span className="mono">{project.year}</span>
                  </div>
                  <h2 className="project-card__title">{project.title[locale]}</h2>
                  <p className="project-card__summary">{project.summary[locale]}</p>
                  {project.notice && (
                    <p className="project-notice-chip">{project.notice.title[locale]}</p>
                  )}
                  <ul className="project-card__stack">
                    {project.stack.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <div className="project-card__actions">
                    <button
                      type="button"
                      className="project-card__cta"
                      onClick={() => setSelected(project)}
                      aria-label={`${dict.work.open}: ${project.title[locale]}`}
                    >
                      {dict.selected.details}
                      <ArrowRight size={14} />
                    </button>
                    <div className="project-card__links">
                      {project.links.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className={`project-card__link project-card__link--${link.kind ?? "other"}`}
                          data-project-slug={project.slug}
                          data-link-kind={link.kind ?? "other"}
                        >
                          {link.label[locale]}
                          <ArrowUpRight size={13} />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selected && (
        <ProjectDialog
          project={selected}
          locale={locale}
          dict={dict}
          categories={categories}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
