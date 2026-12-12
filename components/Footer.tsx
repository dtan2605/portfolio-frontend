import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n";
import { ArrowUp } from "./Icons";

type Props = {
  locale: Locale;
  dict: Dictionary;
};

export function Footer({ locale, dict }: Props) {
  return (
    <footer className="site-footer">
      <div className="container site-footer__top">
        <p className="site-footer__note">{dict.footer.note}</p>
        <div className="site-footer__links">
          <a href="mailto:trandtan2604@gmail.com">Email</a>
          <a href="https://github.com/dtan2605" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <Link href={`/${locale}#top`} className="site-footer__top-link">
            {dict.footer.top}
            <ArrowUp />
          </Link>
        </div>
      </div>

      <div className="container site-footer__meta-row">
        <p>© 2026 Trần Duy Tân</p>
        <p>{dict.footer.source}</p>
        <p>Ho Chi Minh City, VN</p>
      </div>

      <div className="site-footer__mark" aria-hidden="true">
        TÂN<span>®</span>
      </div>
    </footer>
  );
}
