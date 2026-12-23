"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Category, Project } from "@/lib/projects";
import { track } from "@/lib/traffic/client";
import { ProjectThumb } from "./ProjectThumb";
import { ArrowUpRight, CloseIcon } from "./Icons";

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
    track("project_open", { slug: project.slug });
  }, [project.slug]);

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
      data-project-slug={project.slug}
      aria-labelledby="project-dialog-title"
      onClick={(event) => {
        if (event.target === ref.current) dismiss();
      }}
    >
      <div className="project-dialog__hero">
        <ProjectThumb project={project} locale={locale} className="project-dialog__image" eager />
        <span className="project-dialog__index mono">{project.index}</span>
        <button
          type="button"
          className="dialog-close"
          onClick={dismiss}
          aria-label={dict.dialog.close}
        >
          <CloseIcon size={18} />
        </button>
      </div>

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
          <div className="project-dialog__links">
            {project.links.map((link) =>
              link.placeholder ? (
                <span key={link.label.en} className="dialog-links__item dialog-links__item--placeholder">
                  {link.label[locale]} · {dict.dialog.placeholder}
                </span>
              ) : (
                <a
                  key={link.href}
                  className="dialog-links__item"
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  data-link-kind={link.kind ?? "other"}
                >
                  {link.label[locale]}
                  <ArrowUpRight size={14} />
                </a>
              ),
            )}
          </div>
        </div>

        <div className="project-dialog__content">
          <div className="project-dialog__main">
            <p className="project-dialog__summary">{project.summary[locale]}</p>
            <p className="project-dialog__description">{project.description[locale]}</p>

            {project.notice && (
              <aside className="project-notice" data-track-ignore aria-label={dict.dialog.notice}>
                <p className="project-notice__eyebrow">{dict.dialog.notice}</p>
                <h3 className="project-notice__title">{project.notice.title[locale]}</h3>
                <p className="project-notice__body">{project.notice.body[locale]}</p>
                <div className="project-notice__contacts">
                  {project.notice.contacts.map((contact) => {
                    const external = contact.href.startsWith("http");
                    return (
                      <a
                        key={contact.href}
                        className="project-notice__contact"
                        href={contact.href}
                        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                      >
                        {contact.label}
                        {external && <ArrowUpRight size={13} />}
                      </a>
                    );
                  })}
                </div>
              </aside>
            )}

            <section className="project-dialog__section">
              <h3 className="project-dialog__section-title">{dict.dialog.outcomes}</h3>
              <ol className="outcomes">
                {project.outcomes.map((outcome, index) => (
                  <li key={outcome.en}>
                    <span className="mono">{String(index + 1).padStart(2, "0")}</span>
                    <p>{outcome[locale]}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="project-dialog__side">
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
          </aside>
        </div>
      </div>
    </dialog>
  );
}
