import { Container, Section } from "@/components/ui";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion";
import type { HomePageData } from "@/types";
import styles from "./CoolingScienceSection.module.css";

interface CoolingScienceSectionProps {
  data: HomePageData["science"];
}

export function CoolingScienceSection({ data }: CoolingScienceSectionProps) {
  return (
    <Section id="engineering">
      <Container>
        <Reveal className={styles.header}>
          <p className="eyebrow">{data.eyebrow}</p>
          <h2 className="section-title">{data.heading}</h2>
          <p className="lead">{data.summary}</p>
        </Reveal>

        <StaggerGroup className={styles.grid}>
          {data.items.map((item) => (
            <StaggerItem key={item.id} className={styles.item}>
              <span className={styles.index}>{item.index}</span>
              <h3 className={styles.title}>{item.title}</h3>
              <p className={styles.description}>{item.description}</p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </Section>
  );
}
