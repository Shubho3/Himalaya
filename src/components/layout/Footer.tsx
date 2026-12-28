"use client";

import Link from "next/link";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { cn } from "@/lib/cn";
import styles from "./Footer.module.css";

function renderLines(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => (
    <span key={i}>
      {i > 0 ? <br /> : null}
      {line}
    </span>
  ));
}

export function Footer() {
  const { content } = useSiteContent();
  const navLinks = content.layout.filter((item) => item.show && item.menu.trim() !== "");
  const c = content.contact;
  const waDigits = c.whatsapp.replace(/\D/g, "");
  const hasContact = Boolean(c.phone || waDigits || c.email || c.address);

  return (
    <footer className={styles.footer}>
      <svg
        className={styles.peaks}
        viewBox="0 0 1440 170"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 170V120L170 40l120 70L470 10l170 110 120-60 190 80 170-120 140 90 180-60v120z"
          fill="var(--sky)"
        />
        <path
          d="M0 170v-20l240-60 190 60 230-80 260 90 220-70 300 60v20z"
          fill="var(--blue)"
        />
      </svg>

      <div className={styles.foot}>
        <div className={styles.inner}>
          <div>
            <b className={styles.big} lang="hi">
              {content.brand.script}
            </b>
            <p>{content.footer.text}</p>
          </div>

          <ul className={styles.list}>
            {navLinks.map((item) => (
              <li key={item.id}>
                <a className={styles.link} href={`#${item.id}`}>
                  {item.menu}
                </a>
              </li>
            ))}
            <li>
              <Link className={styles.link} href="/admin">
                Admin
              </Link>
            </li>
          </ul>

          <div className={styles.contact}>
            {c.phone ? (
              <p>
                <a
                  className={styles.contactLink}
                  href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}
                >
                  {c.phone}
                </a>
              </p>
            ) : null}
            {waDigits ? (
              <p>
                <a
                  className={styles.contactLink}
                  href={`https://wa.me/${waDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp {c.whatsapp}
                </a>
              </p>
            ) : null}
            {c.email ? (
              <p>
                <a className={styles.contactLink} href={`mailto:${c.email}`}>
                  {c.email}
                </a>
              </p>
            ) : null}
            {c.address ? <p>{renderLines(c.address)}</p> : null}

            <p className={hasContact ? styles.hours : styles.hoursFlush}>
              {renderLines(c.hours)}
            </p>

            {!hasContact && c.missing ? (
              <p className={cn("small", styles.missing)}>{c.missing}</p>
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  );
}
