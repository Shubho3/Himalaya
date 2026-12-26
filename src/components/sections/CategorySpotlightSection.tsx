import Image from "next/image";
import { Container, Section } from "@/components/ui";
import { ParallaxFrame, Reveal } from "@/components/motion";
import type { HomePageData } from "@/types";
import styles from "./CategorySpotlightSection.module.css";

interface CategorySpotlightSectionProps {
  data: HomePageData["categorySpotlight"];
}

export function CategorySpotlightSection({
  data,
}: CategorySpotlightSectionProps) {
  return (
    <Section id="category" tone="surface">
      <Container>
        <div className={styles.grid}>
          <Reveal className={styles.content}>
            <p className="eyebrow">{data.eyebrow}</p>
            <h2 className="section-title">{data.heading}</h2>
            {data.paragraphs.map((paragraph) => (
              <p key={paragraph} className={styles.body}>
                {paragraph}
              </p>
            ))}
            <ul className={styles.points}>
              {data.points.map((point) => (
                <li key={point} className={styles.point}>
                  <span className={styles.bullet} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className={styles.figure}>
            <ParallaxFrame className={styles.mediaFrame} distance={22}>
              <Image
                src={data.image.src}
                alt={data.image.alt}
                width={data.image.width}
                height={data.image.height}
                sizes="(max-width: 900px) 100vw, 50vw"
                className={styles.image}
              />
            </ParallaxFrame>
            <p className={styles.caption}>{data.caption}</p>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
