import Link from "next/link";
import { Container } from "@/components/ui";
import { footerNav } from "@/data/navigation";
import { siteConfig } from "@/data/site";
import styles from "./Footer.module.css";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.grid}>
          <div className={styles.brandGroup}>
            <span className={styles.brand}>{siteConfig.name}</span>
            <p className={styles.tagline}>{siteConfig.tagline}</p>
          </div>

          <div>
            <h2 className={styles.colHeading}>Navigation</h2>
            <nav aria-label="Footer navigation">
              <ul className={styles.links}>
                {footerNav.map((item) => (
                  <li key={item.href + item.label}>
                    <Link href={item.href} className={styles.link}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div>
            <h2 className={styles.colHeading}>Contact</h2>
            <p className={styles.detailText}>
              <a href={`mailto:${siteConfig.email}`} className={styles.link}>
                {siteConfig.email}
              </a>
            </p>
            <p className={styles.detailText}>{siteConfig.hoursLabel}</p>
            <p className={styles.detailText}>{siteConfig.regionLabel}</p>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>
            {year} {siteConfig.name}. All specifications are indicative pending final SKU confirmation.
          </p>
          <p>Desert Evaporative Cooling — India</p>
        </div>
      </Container>
    </footer>
  );
}
