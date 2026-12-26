import { Container, Section } from "@/components/ui";
import { Reveal } from "@/components/motion";
import type { CoolerModel, HomePageData } from "@/types";
import { ModelsInteractiveGrid } from "./ModelsInteractiveGrid";
import styles from "./ModelsShowcaseSection.module.css";

interface ModelsShowcaseSectionProps {
  data: HomePageData["modelsSection"];
  models: CoolerModel[];
}

export function ModelsShowcaseSection({
  data,
  models,
}: ModelsShowcaseSectionProps) {
  return (
    <Section id="models">
      <Container>
        <Reveal className={styles.header}>
          <div className={styles.headerCopy}>
            <p className="eyebrow">{data.eyebrow}</p>
            <h2 className="section-title">{data.heading}</h2>
            <p className="lead">{data.summary}</p>
            <p className={styles.bestFor}>{data.bulkNote}</p>
          </div>
        </Reveal>

        <ModelsInteractiveGrid models={models} ctaLabel={data.ctaLabel} />
      </Container>
    </Section>
  );
}
