import Link from "next/link";
import { Container } from "@/components/ui";
import { primaryNav } from "@/data/navigation";
import { siteConfig } from "@/data/site";
import { MobileMenu } from "./MobileMenu";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <Link id="header-brand" href="/" className={styles.brand}>
          <span>{siteConfig.shortName}</span>
          <span className={styles.brandSub}>Air Cooler</span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Primary navigation">
          <ul className={styles.navList}>
            {primaryNav.map((item) => (
              <li key={item.href + item.label}>
                <Link
                  id={`nav-${item.label.toLowerCase().replaceAll(" ", "-")}`}
                  href={item.href}
                  className={styles.navLink}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link id="header-inquire-cta" href="#inquire" className={styles.cta}>
            Bulk Quote
          </Link>
        </nav>

        <MobileMenu items={primaryNav} />
      </Container>
    </header>
  );
}
