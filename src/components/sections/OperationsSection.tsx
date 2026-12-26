import { Container, Section } from "@/components/ui";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion";
import type { HomePageData } from "@/types";
import styles from "./OperationsSection.module.css";

interface OperationsSectionProps {
  data: HomePageData["operations"];
}

export function OperationsSection({ data }: OperationsSectionProps) {
  return (
    <Section id="manufacturing" tone="surface">
      <Container>
        <Reveal className={styles.header}>
          <p className="eyebrow">{data.eyebrow}</p>
          <h2 className="section-title">{data.heading}</h2>
          <p className="lead">{data.summary}</p>
        </Reveal>

        <StaggerGroup className={styles.grid}>
          {data.steps.map((step) => (
            <StaggerItem key={step.id} className={styles.step}>
              <div className={styles.stepTop}>
                <span className={styles.index}>{step.index}</span>
                <span className={styles.detail}>{step.detail}</span>
              </div>
              <h3 className={styles.title}>{step.title}</h3>
              <p className={styles.description}>{step.description}</p>
            </StaggerItem>
          ))}
        </StaggerGroup>

        <ul className={styles.assuranceBar}>
          {data.assurancePoints.map((point) => (
            <li key={point} className={styles.assuranceItem}>
              <span className={styles.bullet} aria-hidden="true" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
