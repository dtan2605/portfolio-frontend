"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Category, Project } from "@/lib/projects";
import { ProjectPlate } from "./ProjectPlate";
import { CloseIcon } from "./Icons";

type Props = {
  project: Project;
  locale: Locale;
  dict: Dictionary;
  categories: Category[];
  onClose: () => void;
};

export function ProjectDialog({ project, locale, dict, categories, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const category =
    categories.find((item) => item.id === project.category)?.label[locale] ?? project.category;

  const dismiss = useCallback(() => {
    const dialog = ref.current;
    // close() lets the browser restore focus to the element that opened the dialog.
    if (dialog?.open) dialog.close();
    onCloseRef.current();
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onCancel = (event: Event) => {
      event.preventDefault();
      dismiss();
    };

    dialog.addEventListener("cancel", onCancel);
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      document.body.style.overflow = previous;
      if (dialog.open) dialog.close();
    };
  }, [dismiss]);

  return (
    <dialog
      ref={ref}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onClick={(event) => {
        if (event.target === ref.current) dismiss();
      }}
    >
      <div className="project-dialog__inner">
        <div className="project-dialog__head">
          <div>
            <p className="project-dialog__eyebrow">
              {project.index} · {category} · {project.year}
            </p>
            <h2 className="project-dialog__title" id="project-dialog-title">
              {project.title[locale]}
            </h2>
          </div>
          <button
            type="button"
            className="dialog-close"
            onClick={dismiss}
            aria-label={dict.dialog.close}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div
          className="project-dialog__plate"
          style={{ marginTop: 24, aspectRatio: "16 / 7", border: "1px solid var(--line)" }}
        >
          <ProjectPlate kind={project.plate} index={project.index} />
        </div>

        <p className="project-dialog__summary">{project.summary[locale]}</p>
        <p className="project-dialog__description">{project.description[locale]}</p>

        <dl className="project-dialog__meta">
          <div>
            <dt>{dict.dialog.role}</dt>
            <dd>{project.role[locale]}</dd>
          </div>
          <div>
            <dt>{dict.dialog.timeline}</dt>
            <dd>{project.timeline[locale]}</dd>
          </div>
          <div>
            <dt>{dict.dialog.stack}</dt>
            <dd>{project.stack.join(" · ")}</dd>
          </div>
        </dl>

        <section className="project-dialog__section">
          <h3 className="project-dialog__section-title">{dict.dialog.outcomes}</h3>
          <ol className="outcomes">
            {project.outcomes.map((outcome, index) => (
              <li key={outcome.en}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{outcome[locale]}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="dialog-links">
          {project.links.map((link) =>
            link.placeholder ? (
              <span key={link.label.en} className="dialog-links__item dialog-links__item--placeholder">
                {link.label[locale]} · {dict.dialog.placeholder}
              </span>
            ) : (
              <a key={link.label.en} className="dialog-links__item" href={link.href}>
                {link.label[locale]} →
              </a>
            ),
          )}
        </div>
      </div>
    </dialog>
  );
}
