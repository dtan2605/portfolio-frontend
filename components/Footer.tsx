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
      <div className="container site-footer__grid">
        <p className="site-footer__note">{dict.footer.note}</p>
        <p className="site-footer__meta">
          © 2026 Trần Duy Tân · {dict.footer.source}
        </p>
        <Link href={`/${locale}#top`} className="arrow-link" style={{ fontSize: "0.8125rem" }}>
          {dict.footer.top}
          <ArrowUp />
        </Link>
      </div>
    </footer>
  );
}
