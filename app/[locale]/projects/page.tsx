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
        <div className="container">
          <p className="label">{dict.work.label}</p>
          <h1 className="page-head__title">{dict.work.title}</h1>
          <p className="page-head__lede">{dict.work.lede}</p>
          <p className="page-head__notice">{dict.work.notice}</p>
        </div>
      </header>

      <div className="container">
        <WorkExplorer
          locale={locale}
          dict={dict}
          initialProjects={projects}
          categories={categories}
        />
      </div>

      <div className="container" style={{ paddingBottom: 64 }}>
        <p className="section__note">{projectData.notice[locale]}</p>
      </div>
    </main>
  );
}
