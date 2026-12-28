"use client";

import { useState } from "react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { resolveAssetSrc } from "@/lib/paths";
import { cn } from "@/lib/cn";
import styles from "./Header.module.css";

export function Header() {
  const { content } = useSiteContent();
  const [open, setOpen] = useState(false);

  const logoSrc = resolveAssetSrc(content.brand.logo);
  const navLinks = content.layout.filter((item) => item.show && item.menu.trim() !== "");

  return (
    <header className={styles.top}>
      <a className={styles.logo} href="#home">
        {logoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.logoImg} src={logoSrc} alt="" />
        ) : (
          <svg
            className={styles.logoSvg}
            viewBox="0 0 44 40"
            aria-hidden="true"
          >
            <path d="M0 38 17 6l8 14 5-7 14 25z" fill="var(--blue)" />
            <path d="m17 6 6 11-4-2-3 4-3-4-2 2z" fill="var(--white)" />
            <path d="M4 38c10-7 24 5 36-2v2z" fill="var(--pink)" />
          </svg>
        )}
        <span>
          <b lang="hi" className={styles.logoScript}>
            {content.brand.script}
          </b>
          <i className={styles.logoName}>{content.brand.name}</i>
        </span>
      </a>

      <nav
        id="main-nav"
        aria-label="Main"
        className={cn(styles.nav, open && styles.navOpen)}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) {
            setOpen(false);
          }
        }}
      >
        {navLinks.map((item) => (
          <a key={item.id} className={styles.navLink} href={`#${item.id}`}>
            {item.menu}
          </a>
        ))}
      </nav>

      <button
        id="menu-toggle"
        type="button"
        className={styles.menuBtn}
        aria-expanded={open}
        aria-controls="main-nav"
        onClick={() => setOpen((prev) => !prev)}
      >
        {content.brand.menu}
      </button>

      <a className={cn("btn", styles.ctaBtn)} href="#order">
        {content.brand.cta}
      </a>
    </header>
  );
}
