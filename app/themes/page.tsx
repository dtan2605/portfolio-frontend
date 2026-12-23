import type { Metadata } from "next";
import Link from "next/link";
import themeData from "@/data/themes.json";
import "./themes.css";

export const metadata: Metadata = {
  title: "Theme Gallery",
  description: "Bộ sưu tập các theme website đã thiết kế.",
};

type Theme = {
  slug: string;
  name: string;
  category: string;
  description: string;
  author: string;
  previewUrl: string;
  thumbnailUrl: string;
};

export default function ThemesPage() {
  const themes = themeData.themes as Theme[];

  return (
    <main className="theme-gallery">
      <header className="theme-gallery__header">
        <div>
          <p className="theme-gallery__eyebrow">THEME REPOSITORY / {themes.length}</p>
          <h1>Website themes</h1>
          <p className="theme-gallery__lede">
            Một nơi để xem nhanh toàn bộ các giao diện đã thiết kế. Chọn một theme để mở bản live.
          </p>
        </div>
        <Link className="theme-gallery__back" href="/vi">
          ← Portfolio
        </Link>
      </header>

      <section className="theme-grid" aria-label="Danh sách theme">
        {themes.map((theme, index) => (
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
    </main>
  );
}
