import type { Metadata } from "next";
import Link from "next/link";
import themeData from "@/data/themes.json";
import { ThemesExplorer } from "@/components/ThemesExplorer";
import "./themes.css";

export const metadata: Metadata = {
  title: "Theme",
  description: "Bộ sưu tập các theme giao diện đã tạo ra cho nhiều ngành nghề và bài toán khác nhau.",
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
          <p className="theme-gallery__eyebrow">THEME / {themes.length}</p>
          <h1>Theme</h1>
          <p className="theme-gallery__lede">
            Bộ sưu tập các theme giao diện tôi từng tạo ra cho nhiều ngành nghề khác nhau. Mỗi theme là một hướng tiếp cận riêng về bố cục, hình ảnh và trải nghiệm — được thiết kế để biến một bài toán kinh doanh thành một giao diện có thể dùng và trình bày được.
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
