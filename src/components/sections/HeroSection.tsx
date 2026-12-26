import Image from "next/image";
import { ButtonLink, Container } from "@/components/ui";
import { ParallaxFrame, Reveal } from "@/components/motion";
import type { HomePageData } from "@/types";
import styles from "./HeroSection.module.css";

interface HeroSectionProps {
  data: HomePageData["hero"];
}

export function HeroSection({ data }: HeroSectionProps) {
  return (
    <section id="top" className={styles.hero} aria-labelledby="hero-heading">
      <Container>
        <div className={styles.headerGrid}>
          <div className={styles.titleCol}>
            <Reveal immediate y={12} duration={0.48}>
              <p className="eyebrow">{data.eyebrow}</p>
            </Reveal>
            <Reveal immediate delay={0.05} y={22}>
              <h1 id="hero-heading" className="display-title">
                {data.headline}
              </h1>
            </Reveal>
          </div>

          <div className={styles.sideCol}>
            <Reveal immediate delay={0.12} y={16}>
              <p className="lead">{data.subheadline}</p>
            </Reveal>
            <Reveal immediate delay={0.18} y={12}>
              <div className={styles.actions}>
                <ButtonLink
                  id="hero-primary-cta"
                  href={data.primaryCta.href}
                  variant={data.primaryCta.variant}
                >
                  {data.primaryCta.label}
                </ButtonLink>
                <ButtonLink
                  id="hero-secondary-cta"
                  href={data.secondaryCta.href}
                  variant={data.secondaryCta.variant}
                >
                  {data.secondaryCta.label}
                </ButtonLink>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal immediate delay={0.22} y={20}>
          <ParallaxFrame className={styles.mediaFrame} distance={28}>
            <Image
              src={data.image.src}
              alt={data.image.alt}
              width={data.image.width}
              height={data.image.height}
              priority
              sizes="(max-width: 1280px) 100vw, 1216px"
              className={styles.heroImage}
            />
          </ParallaxFrame>
        </Reveal>

        <dl className={styles.statsRow}>
          {data.stats.map((stat) => (
            <div key={stat.id} className={styles.statItem}>
              <dt className={styles.statLabel}>{stat.label}</dt>
              <dd className={styles.statValue}>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
