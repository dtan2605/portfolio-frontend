import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/ContactForm";
import { ArrowRight, ArrowUpRight } from "@/components/Icons";
import { ProjectThumb } from "@/components/ProjectThumb";
import { Reveal } from "@/components/Reveal";
import { dictionaries, isLocale, type Locale } from "@/lib/i18n";
import { categoryLabel, getCategories, getFeatured } from "@/lib/projects";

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

  const t = {
    portfolio: locale === "vi" ? "Hồ sơ / 2026" : "Portfolio / 2026",
    location: "Ho Chi Minh City, VN",
    available: locale === "vi" ? "Sẵn sàng nhận việc" : "Available for work",
    scroll: locale === "vi" ? "Cuộn xuống" : "Scroll to explore",
    ticker: [
      locale === "vi" ? "SẴN SÀNG NHẬN VIỆC" : "AVAILABLE FOR WORK",
      "C# / .NET",
      "REACT",
      "RUST / WASM",
      "PYTHON",
      "POSTGRESQL",
      "DOCKER",
      "HO CHI MINH CITY",
    ],
    capabilitiesLede:
      locale === "vi"
        ? "Từ một yêu cầu còn mơ hồ đến bản chạy được: chốt API và dữ liệu, dựng giao diện, xử lý lỗi, đóng gói Docker và theo dõi sau khi deploy."
        : "From a vague requirement to something running: fix the API and data, build the interface, handle failure, package it with Docker and watch it after deploy.",
    principles:
      locale === "vi"
        ? [
            { title: "Chốt hợp đồng trước", body: "Viết rõ API, dữ liệu vào ra và các trạng thái lỗi trước khi code. Sửa ở bước này rẻ hơn sửa trong production." },
            { title: "Chia lát chạy được", body: "Mỗi lát là một luồng end-to-end có thể demo, không phải nhiều màn hình dở dang. Tiến độ nhìn thấy bằng sản phẩm chạy được." },
            { title: "Đo rồi bàn giao", body: "Mỗi kết quả gắn với một con số — độ lệch preview, thời gian xử lý, số test — kèm tài liệu để người sau tự chạy và kiểm tra." },
          ]
        : [
            { title: "Fix the contract first", body: "Write down the API, the data in and out, and the error states before coding. Changing them here is cheaper than changing them in production." },
            { title: "Ship running slices", body: "Each slice is an end-to-end flow you can demo, not a pile of half-finished screens. Progress is visible as working product." },
            { title: "Measure, then hand over", body: "Every result carries a number — preview deviation, processing time, test count — plus documentation so the next person can run and check it." },
          ],
    contactTitleA: locale === "vi" ? "CÙNG NHAU" : "LET'S BUILD",
    contactTitleB: locale === "vi" ? "XÂY DỰNG." : "SOMETHING.",
  };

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
        <div className="container hero__top">
          <p>{t.portfolio}</p>
          <p>{t.location}</p>
          <p className="hero__status">
            <span className="status-dot" aria-hidden="true" />
            {t.available}
          </p>
        </div>

        <div className="container hero__display">
          <h1 className="hero__title">
            <span>FULL-STACK</span>
            <span className="hero__title-accent">
              DEVELOPER<span className="hero__dot">.</span>
            </span>
          </h1>
        </div>

        <div className="container hero__foot">
          <div className="hero__intro">
            <p className="label hero__eyebrow">{dict.hero.eyebrow}</p>
            <p className="hero__lede">{dict.hero.lede}</p>
            <div className="hero__actions">
              <Link className="button" href={`/${locale}/projects`}>
                {dict.hero.primaryCta}
                <ArrowRight />
              </Link>
              <a className="arrow-link" href="#contact">
                {dict.hero.secondaryCta}
                <ArrowUpRight />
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
        </div>

        <div className="container hero__scroll">
          <span className="mono">01</span>
          <span>{t.scroll}</span>
          <span className="hero__scroll-line" aria-hidden="true" />
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[0, 1].map((copy) => (
            <div className="ticker__group" key={copy}>
              {t.ticker.map((item) => (
                <span className="ticker__item" key={`${copy}-${item}`}>
                  {item}
                  <span className="ticker__sep">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="section work-section" aria-labelledby="selected-title">
        <div className="container section__head">
          <div className="section__head-main">
            <p className="label">{dict.selected.label}</p>
            <h2 className="section__title" id="selected-title">
              {dict.selected.title}
            </h2>
          </div>
          <p className="section__lede">{dict.selected.lede}</p>
          <Link className="section__more" href={`/${locale}/projects`}>
            {dict.selected.viewAll}
            <ArrowUpRight />
          </Link>
        </div>

        <div className="container work-grid">
          {featured.map((project, position) => {
            const live = project.links.find((link) => link.kind === "live");
            const repo = project.links.find((link) => link.kind === "repo");
            return (
              <Reveal key={project.slug} className={`work-card work-card--${position + 1}`} delay={position * 60}>
                <Link
                  href={`/${locale}/projects#${project.slug}`}
                  className="work-card__media"
                >
                  <ProjectThumb project={project} locale={locale} className="work-card__image" eager={position === 0} />
                  <span className="work-card__index mono">{project.index}</span>
                  <span className="work-card__badge">
                    {categoryLabel(categories, project.category, locale)} · {project.year}
                  </span>
                  <span className="work-card__open">
                    {dict.selected.details}
                    <ArrowUpRight size={14} />
                  </span>
                </Link>

                <div className="work-card__body">
                  <div className="work-card__title-row">
                    <h3 className="work-card__title">
                      <Link href={`/${locale}/projects#${project.slug}`}>{project.title[locale]}</Link>
                    </h3>
                    <span className="work-card__year mono">{project.year}</span>
                  </div>
                  <p className="work-card__summary">{project.summary[locale]}</p>
                  <div className="work-card__foot">
                    <ul className="work-card__stack">
                      {project.stack.slice(0, 5).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <div className="work-card__links">
                      {live && (
                        <a href={live.href} target="_blank" rel="noreferrer">
                          {live.label[locale]}
                          <ArrowUpRight size={13} />
                        </a>
                      )}
                      {repo && (
                        <a href={repo.href} target="_blank" rel="noreferrer">
                          {repo.label[locale]}
                          <ArrowUpRight size={13} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <div className="container section__foot">
          <p className="section__note">
            {locale === "vi"
              ? "Bốn dự án trong danh mục, từ AI và nền tảng đến xử lý ảnh và thương mại điện tử."
              : "Four projects in the index: AI, platforms, imaging and commerce."}
          </p>
          <Link className="arrow-link" href={`/${locale}/projects`}>
            {dict.selected.viewAll}
            <ArrowRight />
          </Link>
        </div>
      </section>

      <section className="section capabilities" id="about" aria-labelledby="capabilities-title">
        <div className="container capabilities__head">
          <div>
            <p className="label">{dict.capabilities.label}</p>
            <h2 className="capabilities__title" id="capabilities-title">
              {dict.capabilities.title}
            </h2>
          </div>
          <p className="capabilities__lede">{t.capabilitiesLede}</p>
        </div>

        <div className="container capabilities__grid">
          {dict.capabilities.rows.map((row, index) => (
            <div className="capability" key={row.title}>
              <span className="capability__index mono">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="capability__title">{row.title}</h3>
              <p className="capability__items">{row.items}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section approach" aria-labelledby="approach-title">
        <div className="container approach__head">
          <p className="label">{dict.approach.label}</p>
          <p className="approach__index mono">/ 03</p>
        </div>
        <blockquote className="container approach__quote" id="approach-title">
          {dict.approach.quote}
        </blockquote>
        <div className="container approach__body">
          <p className="approach__text">{dict.approach.body}</p>
          <div className="approach__principles">
            {t.principles.map((item, index) => (
              <div className="principle" key={item.title}>
                <span className="principle__index mono">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="principle__title">{item.title}</h3>
                <p className="principle__body">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="contact" id="contact" aria-labelledby="contact-title">
        <div className="container contact__head">
          <p className="label">{dict.contact.label}</p>
          <h2 className="contact__title" id="contact-title">
            <span>{t.contactTitleA}</span>
            <span>{t.contactTitleB}</span>
          </h2>
        </div>

        <div className="container contact__grid">
          <div className="contact__direct">
            <p className="contact__lede">{dict.contact.lede}</p>
            <p className="contact__direct-label">{dict.contact.direct}</p>
            <a className="contact__email" href="mailto:trandtan2604@gmail.com">
              trandtan2604@gmail.com
            </a>
            <a className="contact__email" href="tel:+84901024786">
              0901 024 786
            </a>
            <a
              className="contact__email"
              href="https://github.com/dtan2605"
              target="_blank"
              rel="noreferrer"
            >
              github.com/dtan2605
            </a>
          </div>
          <ContactForm locale={locale} dict={dict} />
        </div>
      </section>
    </main>
  );
}
