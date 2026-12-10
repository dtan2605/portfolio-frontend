import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/ContactForm";
import { ArrowRight } from "@/components/Icons";
import { ProjectPlate } from "@/components/ProjectPlate";
import { Reveal } from "@/components/Reveal";
import { dictionaries, isLocale, type Locale } from "@/lib/i18n";
import { categoryLabel, getCategories, getFeatured, getProjects } from "@/lib/projects";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = dictionaries[locale];
  return {
    title: dict.meta.homeTitle,
    description: dict.meta.homeDescription,
    alternates: { canonical: `/${locale}`, languages: { vi: "/vi", en: "/en" } },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const dict = dictionaries[locale];
  const featured = getFeatured();
  const categories = getCategories();
  const total = getProjects().length;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Trần Duy Tân",
    jobTitle: locale === "vi" ? "Lập trình viên full-stack" : "Full-stack developer",
    description: dict.hero.lede,
    knowsAbout: ["Next.js", "Node.js", "TypeScript", "PostgreSQL", "Accessibility"],
  };

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="hero">
        <div className="hero__signal" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <Reveal className="container hero__grid">
          <div>
            <p className="label hero__eyebrow">{dict.hero.eyebrow}</p>
            <h1 className="hero__title">
              {dict.hero.title} <span>{dict.hero.titleAccent}</span>
            </h1>
            <p className="hero__lede">{dict.hero.lede}</p>
            <div className="hero__actions">
              <Link className="button" href={`/${locale}/projects`}>
                {dict.hero.primaryCta}
                <ArrowRight />
              </Link>
              <a className="arrow-link" href="#contact">
                {dict.hero.secondaryCta}
              </a>
            </div>
          </div>

          <aside className="spec" aria-labelledby="spec-title">
            <h2 className="spec__title" id="spec-title">
              {dict.hero.specTitle}
            </h2>
            <dl>
              {dict.hero.spec.map((row) => (
                <div className="spec__row" key={row.label}>
                  <dt className="spec__label">{row.label}</dt>
                  <dd className="spec__value">{row.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </Reveal>
      </section>

      <section className="section" aria-labelledby="selected-title">
        <Reveal className="container">
          <div className="section__head">
            <div>
              <p className="label">{dict.selected.label}</p>
              <h2 className="section__title" id="selected-title">
                {dict.selected.title}
              </h2>
            </div>
            <p className="section__lede">{dict.selected.lede}</p>
          </div>

          <div className="work-index">
            {featured.map((project) => (
              <Link
                key={project.slug}
                href={`/${locale}/projects#${project.slug}`}
                className="work-row"
              >
                <span className="work-row__num mono">{project.index}</span>
                <span>
                  <span className="work-row__title">{project.title[locale]}</span>
                  <span className="work-row__summary">{project.summary[locale]}</span>
                </span>
                <span className="work-row__meta">
                  {categoryLabel(categories, project.category, locale)} · {project.year}
                </span>
                <span className="work-row__arrow" aria-hidden="true">
                  <ArrowRight size={18} />
                </span>
              </Link>
            ))}
          </div>

          <div className="section__foot">
            <p className="section__note">
              {locale === "vi"
                ? `Còn ${total - featured.length} dự án khác trong danh mục, gồm di động, AI, hạ tầng và dữ liệu.`
                : `${total - featured.length} more projects in the index: mobile, AI, infrastructure and data.`}
            </p>
            <Link className="arrow-link" href={`/${locale}/projects`}>
              {dict.selected.viewAll}
              <ArrowRight />
            </Link>
          </div>
        </Reveal>
      </section>

      <section className="section" id="about" aria-labelledby="capabilities-title">
        <Reveal className="container">
          <div className="section__head">
            <div>
              <p className="label">{dict.capabilities.label}</p>
              <h2 className="section__title" id="capabilities-title">
                {dict.capabilities.title}
              </h2>
            </div>
          </div>

          <div className="spec-list">
            {dict.capabilities.rows.map((row) => (
              <div className="spec-list__row" key={row.title}>
                <h3 className="spec-list__title">{row.title}</h3>
                <p className="spec-list__items">{row.items}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section" aria-labelledby="approach-title">
        <Reveal className="container">
          <div className="section__head">
            <div>
              <p className="label">{dict.approach.label}</p>
              <h2 className="section__title" id="approach-title">
                {locale === "vi" ? "Đo trước, rồi mới tin." : "Measure first, then trust."}
              </h2>
            </div>
          </div>
          <div className="approach">
            <blockquote className="approach__quote">{dict.approach.quote}</blockquote>
            <p className="approach__body">{dict.approach.body}</p>
          </div>
        </Reveal>
      </section>

      <section className="section contact" id="contact" aria-labelledby="contact-title">
        <Reveal className="container contact__grid">
          <div>
            <p className="label">{dict.contact.label}</p>
            <h2 className="contact__title" id="contact-title">
              {dict.contact.title}
            </h2>
            <p className="contact__lede">{dict.contact.lede}</p>
            <div className="contact__direct">
              <p className="contact__direct-label">{dict.contact.direct}</p>
              <a className="contact__email" href="mailto:trandtan2604@gmail.com">
                trandtan2604@gmail.com
              </a>
              <a className="contact__email" href="tel:+84901024786">
                0901 024 786
              </a>
              <a className="contact__email" href="https://github.com/dtan2605" target="_blank" rel="noreferrer">
                github.com/dtan2605
              </a>
            </div>
          </div>
          <ContactForm locale={locale} dict={dict} />
        </Reveal>
      </section>

      <section className="section" aria-labelledby="work-plate-title">
        <Reveal className="container">
          <div className="section__head">
            <div>
              <p className="label">{locale === "vi" ? "Một dự án" : "One project"}</p>
              <h2 className="section__title" id="work-plate-title">
                {locale === "vi"
                  ? "Mỗi dự án có một dấu hiệu riêng, vẽ bằng hình học."
                  : "Every project gets its own mark, drawn from geometry."}
              </h2>
            </div>
            <p className="section__lede">
              {locale === "vi"
                ? "Không dùng ảnh stock hay ảnh chụp màn hình giả. Các mảng hình dưới đây là hình tự vẽ, mỗi loại ứng với một nhóm công việc."
                : "No stock photos and no fake screenshots. These plates are self-drawn, one per kind of work."}
            </p>
          </div>
          <div className="plate-strip" aria-hidden="true">
            {(["grid", "nodes", "bars", "rules", "arcs"] as const).map((kind, index) => (
              <div className="plate-strip__item" key={kind}>
                <ProjectPlate kind={kind} index={String(index + 1)} />
              </div>
            ))}
          </div>
        </Reveal>
      </section>
    </main>
  );
}
