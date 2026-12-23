"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { MenuIcon } from "./Icons";

type Props = {
  locale: Locale;
  dict: Dictionary;
};

export function Header({ locale, dict }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = pathname.startsWith(`/${locale}/projects`)
    ? "work"
    : pathname.startsWith("/themes")
      ? "themes"
      : "home";

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const other: Locale = locale === "vi" ? "en" : "vi";
  const rest = pathname.replace(/^\/(vi|en)/, "") || "";
  const otherHref = `/${other}${rest}`;
  const availability = locale === "vi" ? "Sẵn sàng nhận việc" : "Available for work";

  const rememberLocale = (value: Locale) => {
    document.cookie = `portfolio_locale=${value}; path=/; max-age=31536000; samesite=lax`;
  };

  const nav = [
    { href: `/${locale}/projects`, label: dict.nav.work, current: active === "work" },
    { href: "/themes", label: "Frontend themes", current: active === "themes" },
    { href: `/${locale}#about`, label: dict.nav.about, current: false },
    { href: `/${locale}#contact`, label: dict.nav.contact, current: false },
  ];

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link
          href={`/${locale}`}
          className="brand"
          aria-label="TÂN® Full-stack developer — Trần Duy Tân"
        >
          <span className="brand__mark">
            TÂN<span>®</span>
          </span>
          <span className="brand__role">Full-stack developer</span>
        </Link>

        <nav className="site-nav" aria-label={locale === "vi" ? "Điều hướng chính" : "Main navigation"}>
          <span className="site-nav__status">
            <span className="status-dot" aria-hidden="true" />
            {availability}
          </span>
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="site-nav__link"
              aria-current={item.current ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
          <span className="lang-switch" role="group" aria-label={dict.nav.switchLabel}>
            <Link
              href={locale === "vi" ? pathname : `/vi${rest}`}
              className="lang-switch__link"
              aria-current={locale === "vi" ? "true" : undefined}
              lang="vi"
              onClick={() => rememberLocale("vi")}
            >
              VI
            </Link>
            <Link
              href={locale === "en" ? pathname : `/en${rest}`}
              className="lang-switch__link"
              aria-current={locale === "en" ? "true" : undefined}
              lang="en"
              onClick={() => rememberLocale("en")}
            >
              EN
            </Link>
          </span>
        </nav>

        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? (locale === "vi" ? "Đóng menu" : "Close menu") : locale === "vi" ? "Mở menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <MenuIcon />
        </button>
      </div>

      {open && (
        <div className="mobile-menu" id="mobile-menu">
          <div className="container mobile-menu__inner">
            <span className="mobile-menu__status">
              <span className="status-dot" aria-hidden="true" />
              {availability}
            </span>
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="mobile-menu__link">
                {item.label}
              </Link>
            ))}
            <Link
              href={otherHref}
              className="arrow-link mobile-menu__lang"
              onClick={() => rememberLocale(other)}
              hrefLang={other}
            >
              {locale === "vi" ? "English" : "Tiếng Việt"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
