import type { Locale } from "@/lib/i18n";
import type { Project } from "@/lib/projects";
import { ProjectPlate } from "./ProjectPlate";

type Props = {
  project: Project;
  locale: Locale;
  className?: string;
  eager?: boolean;
};

export function ProjectThumb({ project, locale, className, eager = false }: Props) {
  if (!project.thumb) {
    return <ProjectPlate kind={project.plate} index={project.index} className={className} />;
  }

  return (
    <img
      className={className}
      src={project.thumb}
      alt={project.title[locale]}
      width={1200}
      height={750}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
