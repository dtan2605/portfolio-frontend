import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkExplorer } from "@/components/WorkExplorer";
import { dictionaries, isLocale, type Locale } from "@/lib/i18n";
import { getCategories, getProjects, projectData } from "@/lib/projects";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = dictionaries[locale];
  return {
    title: dict.meta.workTitle,
    description: dict.meta.workDescription,
    alternates: { canonical: `/${locale}/projects`, languages: { vi: "/vi/projects", en: "/en/projects" } },
  };
}

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const dict = dictionaries[locale];
  const projects = getProjects();
  const categories = getCategories();

  return (
    <main id="main">
      <header className="page-head">
        <div className="container page-head__top">
          <p className="label">{dict.work.label}</p>
          <p className="mono page-head__count">
            {String(projects.length).padStart(2, "0")} / 2026
          </p>
        </div>
        <div className="container page-head__display">
          <h1 className="page-head__title">
            {locale === "vi" ? "DỰ ÁN" : "WORK"}
            <span>.</span>
          </h1>
          <div className="page-head__aside">
            <p className="page-head__lede">{dict.work.lede}</p>
            <p className="page-head__notice">{dict.work.notice}</p>
          </div>
        </div>
      </header>

      <WorkExplorer
        locale={locale}
        dict={dict}
        initialProjects={projects}
        categories={categories}
      />

      <div className="container page-note">
        <p className="section__note">{projectData.notice[locale]}</p>
      </div>
    </main>
  );
}
