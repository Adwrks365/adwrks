"use client";

import Image from "next/image";
import Link from "next/link";
import type { ComponentProps } from "react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import type { Locale } from "@/i18n/routing";
import { getSiteConfig, type NavItem } from "@/lib/site";

/** Avoid aggressive RSC prefetch from global nav (Header). */
function NavLink(props: ComponentProps<typeof Link>) {
  return <Link prefetch={false} {...props} />;
}

function NavChevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`ms-1 inline-block h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.25a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href);
}

function DesktopAreasDropdown({
  item,
  open,
  onOpen,
  onClose,
  pathname,
  closeAll,
  allAreasLabel,
}: {
  item: NavItem;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  pathname: string;
  closeAll: () => void;
  allAreasLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [expandedRegion, setExpandedRegion] = useState<string | null>(null);
  const active =
    isActive(pathname, item.href) ||
    item.areaGroups?.some(
      (g) =>
        (g.regionHref && isActive(pathname, g.regionHref)) ||
        g.items.some((city) => isActive(pathname, city.href)),
    );

  useEffect(() => {
    if (!open) setExpandedRegion(null);
  }, [open]);

  const handleClose = () => {
    setExpandedRegion(null);
    onClose();
  };

  return (
    <div
      ref={ref}
      className="site-nav-group relative"
      onMouseEnter={onOpen}
      onMouseLeave={handleClose}
      onFocus={onOpen}
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node)) handleClose();
      }}
    >
      <NavLink
        href={item.href}
        className={`site-nav-link site-nav-link-dropdown ${active ? "is-active" : ""}`}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={closeAll}
      >
        {item.label}
        <NavChevron open={open} />
      </NavLink>
      <div
        className={`site-nav-dropdown site-nav-dropdown--areas site-nav-dropdown--areas-panel ${open ? "is-open" : ""}`}
        role="menu"
      >
        <NavLink
          href={item.href}
          className="site-nav-dropdown-parent site-nav-dropdown-parent--hub"
          role="menuitem"
          onClick={closeAll}
        >
          {allAreasLabel}
        </NavLink>
        <ul className="site-nav-areas-regions" role="presentation">
          {item.areaGroups?.map((group) => {
            const regionOpen = expandedRegion === group.id;
            return (
              <li
                key={group.id}
                className={`site-nav-areas-region ${regionOpen ? "is-open" : ""}`.trim()}
              >
                <button
                  type="button"
                  className="site-nav-areas-region-trigger"
                  aria-expanded={regionOpen}
                  onClick={() => setExpandedRegion(regionOpen ? null : group.id)}
                >
                  <span>{group.label}</span>
                  <NavChevron open={regionOpen} />
                </button>
                {regionOpen && (
                  <ul className="site-nav-areas-cities" role="menu">
                    {group.regionHref && (
                      <li role="none">
                        <NavLink
                          href={group.regionHref}
                          className={`site-nav-dropdown-item site-nav-dropdown-item--region-page ${
                            isActive(pathname, group.regionHref) ? "is-active" : ""
                          }`}
                          role="menuitem"
                          onClick={closeAll}
                        >
                          {group.regionPageLabel ?? group.label}
                        </NavLink>
                      </li>
                    )}
                    {group.items.map((city) => (
                      <li key={city.href} role="none">
                        <NavLink
                          href={city.href}
                          className={`site-nav-dropdown-item ${isActive(pathname, city.href) ? "is-active" : ""}`}
                          role="menuitem"
                          onClick={closeAll}
                        >
                          {city.label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function DesktopToolsMegaDropdown({
  item,
  open,
  onToggle,
  onClose,
  pathname,
  closeAll,
  hubLabel,
}: {
  item: NavItem;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  pathname: string;
  closeAll: () => void;
  hubLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const active =
    isActive(pathname, item.href) ||
    item.toolGroups?.some((g) => g.items.some((link) => isActive(pathname, link.href)));

  return (
    <div ref={ref} className="site-nav-group relative">
      <button
        type="button"
        className={`site-nav-link site-nav-link-dropdown ${active ? "is-active" : ""}`}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={onToggle}
      >
        {item.label}
        <NavChevron open={open} />
      </button>
      <div
        className={`site-nav-dropdown site-nav-dropdown--tools-mega ${open ? "is-open" : ""}`}
        role="menu"
      >
        <NavLink
          href={item.href}
          className="site-nav-dropdown-parent site-nav-dropdown-parent--hub"
          role="menuitem"
          onClick={closeAll}
        >
          {hubLabel}
        </NavLink>
        <div className="site-nav-tools-columns">
          {item.toolGroups?.map((group) => (
            <div key={group.id} className="site-nav-tools-col">
              <p className="site-nav-tools-col-title">{group.label}</p>
              <ul>
                {group.items.map((link) => (
                  <li key={link.href}>
                    <NavLink
                      href={link.href}
                      className={`site-nav-dropdown-item ${isActive(pathname, link.href) ? "is-active" : ""}`}
                      role="menuitem"
                      onClick={closeAll}
                    >
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DesktopToggleDropdown({
  item,
  open,
  onToggle,
  onClose,
  pathname,
  closeAll,
}: {
  item: NavItem;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  pathname: string;
  closeAll: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const menuId = `nav-menu-${item.href.replace(/#/g, "")}`;
  const active = item.children?.some((child) => isActive(pathname, child.href)) ?? false;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, onClose]);

  return (
    <div ref={ref} className="site-nav-group relative">
      <button
        type="button"
        className={`site-nav-link site-nav-link-dropdown ${active ? "is-active" : ""}`}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={onToggle}
      >
        {item.label}
        <NavChevron open={open} />
      </button>
      <div
        id={menuId}
        className={`site-nav-dropdown ${open ? "is-open" : ""}`}
        role="menu"
      >
        {item.children?.map((child) => (
          <NavLink
            key={child.href}
            href={child.href}
            className={`site-nav-dropdown-item ${isActive(pathname, child.href) ? "is-active" : ""}`}
            role="menuitem"
            onClick={closeAll}
          >
            {child.label}
          </NavLink>
        ))}
      </div>
    </div>
  );
}

function DesktopDropdown({
  item,
  open,
  onOpen,
  onClose,
  pathname,
  closeAll,
  blogPath,
  allArticlesLabel,
  freeToolsPath,
  allFreeToolsLabel,
}: {
  item: NavItem;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  pathname: string;
  closeAll: () => void;
  blogPath: string;
  allArticlesLabel: string;
  freeToolsPath: string;
  allFreeToolsLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const active = isActive(pathname, item.href);

  return (
    <div
      ref={ref}
      className="site-nav-group relative"
      onMouseEnter={onOpen}
      onMouseLeave={onClose}
      onFocus={onOpen}
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node)) onClose();
      }}
    >
      <NavLink
        href={item.href}
        className={`site-nav-link site-nav-link-dropdown ${active ? "is-active" : ""}`}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={closeAll}
      >
        {item.label}
        <NavChevron open={open} />
      </NavLink>
      <div className={`site-nav-dropdown ${open ? "is-open" : ""}`} role="menu">
        <NavLink
          href={item.href}
          className="site-nav-dropdown-parent"
          role="menuitem"
          onClick={closeAll}
        >
          {item.href === blogPath
            ? allArticlesLabel
            : item.href === freeToolsPath
              ? allFreeToolsLabel
              : item.label}
        </NavLink>
        {item.children?.map((child) => (
          <NavLink
            key={child.href}
            href={child.href}
            className={`site-nav-dropdown-item ${isActive(pathname, child.href) ? "is-active" : ""}`}
            role="menuitem"
            onClick={closeAll}
          >
            {child.label}
          </NavLink>
        ))}
      </div>
    </div>
  );
}

function SiteHeaderNav({ pathname, locale }: { pathname: string; locale: Locale }) {
  const site = getSiteConfig(locale);
  const nav = site.primaryNav;
  const homeHref = locale === "en" ? "/en/" : "/";
  const contactHref = locale === "en" ? "/en/contact-us/" : "/contact-us/";
  const ctaLabel = locale === "en" ? "Get a consultation" : "התייעצו איתנו";
  const blogPath = locale === "en" ? "/en/blog/" : "/blog/";
  const allArticlesLabel = locale === "en" ? "All articles" : "כל המאמרים";
  const allAreasLabel = locale === "en" ? "All service areas" : "לכל אזורי השירות";
  const allToolsHubLabel =
    locale === "en" ? "All tools & calculators" : "לכל כלי הבדיקה והמחשבונים";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [mobileAreaRegion, setMobileAreaRegion] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const closeAll = useCallback(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
    setMobileExpanded(null);
    setMobileAreaRegion(null);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeAll]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header ${scrolled ? "site-header--scrolled" : ""}`.trim()}>
      <Container className="site-header-inner">
        <NavLink href={homeHref} className="shrink-0" aria-label={`${site.name} – ${locale === "en" ? "Home" : "דף הבית"}`} onClick={closeAll}>
          <Image
            src={site.logo}
            alt={site.name}
            width={140}
            height={47}
            priority
            className="h-auto w-[130px] sm:w-[140px]"
          />
        </NavLink>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label={locale === "en" ? "Main menu" : "תפריט ראשי"}>
          {nav.map((item) =>
            item.areaGroups ? (
              <DesktopAreasDropdown
                key={item.href}
                item={item}
                open={openDropdown === item.href}
                onOpen={() => setOpenDropdown(item.href)}
                onClose={() => setOpenDropdown(null)}
                pathname={pathname}
                closeAll={closeAll}
                allAreasLabel={allAreasLabel}
              />
            ) : item.toolGroups ? (
              <DesktopToolsMegaDropdown
                key={item.href}
                item={item}
                open={openDropdown === item.href}
                onToggle={() =>
                  setOpenDropdown((current) => (current === item.href ? null : item.href))
                }
                onClose={() => setOpenDropdown(null)}
                pathname={pathname}
                closeAll={closeAll}
                hubLabel={allToolsHubLabel}
              />
            ) : item.parentMenuToggleOnly && item.children ? (
              <DesktopToggleDropdown
                key={item.href}
                item={item}
                open={openDropdown === item.href}
                onToggle={() =>
                  setOpenDropdown((current) => (current === item.href ? null : item.href))
                }
                onClose={() => setOpenDropdown(null)}
                pathname={pathname}
                closeAll={closeAll}
              />
            ) : item.children ? (
              <DesktopDropdown
                key={item.href}
                item={item}
                open={openDropdown === item.href}
                onOpen={() => setOpenDropdown(item.href)}
                onClose={() => setOpenDropdown(null)}
                pathname={pathname}
                closeAll={closeAll}
                blogPath={blogPath}
                allArticlesLabel={allArticlesLabel}
                freeToolsPath=""
                allFreeToolsLabel={allToolsHubLabel}
              />
            ) : (
              <NavLink
                key={item.href}
                href={item.href}
                className={`site-nav-link ${isActive(pathname, item.href) ? "is-active" : ""}`}
                onClick={closeAll}
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher locale={locale} />
          <Button href={contactHref} size="sm">
            {ctaLabel}
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2.5 text-slate-700 hover:bg-slate-100 lg:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <span className="sr-only">{locale === "en" ? "Open menu" : "פתח תפריט"}</span>
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </Container>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden"
          aria-label={locale === "en" ? "Mobile menu" : "תפריט נייד"}
        >
          <ul className="space-y-1">
            <li className="px-3 py-2">
              <LanguageSwitcher locale={locale} />
            </li>
            {nav.map((item) => (
              <li key={item.href}>
                {item.areaGroups || item.children || item.toolGroups ? (
                  <>
                    <button
                      type="button"
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
                      onClick={() =>
                        setMobileExpanded(mobileExpanded === item.href ? null : item.href)
                      }
                      aria-expanded={mobileExpanded === item.href}
                    >
                      {item.label}
                      <NavChevron open={mobileExpanded === item.href} />
                    </button>
                    {mobileExpanded === item.href && (
                      <ul className="me-3 mt-1 space-y-1 border-r-2 border-sky-100 pe-3">
                        {!item.parentMenuToggleOnly && (
                          <li>
                            <NavLink
                              href={item.href}
                              className="block rounded-lg px-3 py-2 text-sm font-medium text-sky-700 hover:bg-sky-50"
                              onClick={closeAll}
                            >
                              {item.areaGroups
                                ? allAreasLabel
                                : item.href === blogPath
                                  ? allArticlesLabel
                                  : item.label}
                            </NavLink>
                          </li>
                        )}
                        {item.areaGroups?.map((group) => (
                          <li key={group.id} className="pt-0.5">
                            <button
                              type="button"
                              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold hover:bg-slate-50 ${
                                mobileAreaRegion === group.id ? "bg-sky-50 text-sky-900" : "text-slate-700"
                              }`}
                              aria-expanded={mobileAreaRegion === group.id}
                              onClick={() =>
                                setMobileAreaRegion(mobileAreaRegion === group.id ? null : group.id)
                              }
                            >
                              {group.label}
                              <NavChevron open={mobileAreaRegion === group.id} />
                            </button>
                            {mobileAreaRegion === group.id && (
                              <ul className="me-2 mt-0.5 space-y-0.5 border-r border-sky-100 pe-2">
                                {group.regionHref && (
                                  <li>
                                    <NavLink
                                      href={group.regionHref}
                                      className="site-nav-mobile-region-page block rounded-lg px-3 py-2 text-sm font-semibold text-sky-800 hover:bg-sky-50"
                                      onClick={closeAll}
                                    >
                                      {group.regionPageLabel ?? group.label}
                                    </NavLink>
                                  </li>
                                )}
                                {group.items.map((city) => (
                                  <li key={city.href}>
                                    <NavLink
                                      href={city.href}
                                      className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-sky-50"
                                      onClick={closeAll}
                                    >
                                      {city.label}
                                    </NavLink>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                        {item.parentMenuToggleOnly && item.toolGroups ? (
                          <li>
                            <NavLink
                              href={item.href}
                              className="block rounded-lg px-3 py-2 text-sm font-medium text-sky-700 hover:bg-sky-50"
                              onClick={closeAll}
                            >
                              {allToolsHubLabel}
                            </NavLink>
                          </li>
                        ) : null}
                        {item.toolGroups?.map((group) => (
                          <li key={group.id} className="pt-1">
                            <p className="px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                              {group.label}
                            </p>
                            <ul className="space-y-0.5">
                              {group.items.map((link) => (
                                <li key={link.href}>
                                  <NavLink
                                    href={link.href}
                                    className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-sky-50"
                                    onClick={closeAll}
                                  >
                                    {link.label}
                                  </NavLink>
                                </li>
                              ))}
                            </ul>
                          </li>
                        ))}
                        {item.children?.map((child) => (
                          <li key={child.href}>
                            <NavLink
                              href={child.href}
                              className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-sky-50"
                              onClick={closeAll}
                            >
                              {child.label}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <NavLink
                    href={item.href}
                    className={`block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-slate-50 ${
                      isActive(pathname, item.href) ? "bg-sky-50 text-sky-800" : "text-slate-800"
                    }`}
                    onClick={closeAll}
                  >
                    {item.label}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

type SiteHeaderProps = {
  locale?: Locale;
};

export function SiteHeader({ locale = "he" }: SiteHeaderProps) {
  const pathname = usePathname();
  return <SiteHeaderNav key={pathname} pathname={pathname} locale={locale} />;
}
