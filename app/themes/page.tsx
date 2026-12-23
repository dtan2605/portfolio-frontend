import type { Metadata } from "next";
import Link from "next/link";
import themeData from "@/data/themes.json";
import { ThemesExplorer } from "@/components/ThemesExplorer";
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
          <p className="theme-gallery__eyebrow">FRONTEND THEMES / {themes.length}</p>
          <h1>Frontend themes</h1>
          <p className="theme-gallery__lede">
            Quản lý và xem nhanh toàn bộ giao diện frontend đã thiết kế. Chọn một theme để mở bản live.
          </p>
        </div>
        <Link className="theme-gallery__back" href="/vi">
          ← Portfolio
        </Link>
      </header>

      <ThemesExplorer themes={themes} />
    </main>
  );
}
