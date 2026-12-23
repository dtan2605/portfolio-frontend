import data from "@/data/projects.json";

export type LocalizedText = { vi: string; en: string };

export type ProjectLink = {
  label: LocalizedText;
  href: string;
  kind?: "live" | "repo" | "other";
  placeholder?: boolean;
};

export type ProjectContactLink = {
  label: string;
  href: string;
};

export type ProjectNotice = {
  title: LocalizedText;
  body: LocalizedText;
  contacts: ProjectContactLink[];
};

export type Project = {
  slug: string;
  index: string;
  year: number;
  category: string;
  plate: "grid" | "nodes" | "bars" | "rules" | "arcs";
  thumb?: string;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  notice?: ProjectNotice;
  role: LocalizedText;
  timeline: LocalizedText;
  stack: string[];
  outcomes: LocalizedText[];
  links: ProjectLink[];
};

export type Category = { id: string; label: LocalizedText };

export type ProjectData = {
  updated: string;
  categories: Category[];
  projects: Project[];
};

export const projectData = data as ProjectData;

export function getCategories(): Category[] {
  return projectData.categories;
}

export function getProjects(): Project[] {
  return projectData.projects;
}

export function getFeatured(): Project[] {
  return projectData.projects;
}

export function getProject(slug: string): Project | undefined {
  return projectData.projects.find((project) => project.slug === slug);
}

export function categoryLabel(categories: Category[], id: string, locale: "vi" | "en"): string {
  return categories.find((category) => category.id === id)?.label[locale] ?? id;
}
