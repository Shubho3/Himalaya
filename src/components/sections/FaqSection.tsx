import { Container, Section } from "@/components/ui";
import { Reveal } from "@/components/motion";
import type { HomePageData } from "@/types";
import { FaqAccordion } from "./FaqAccordion";
import styles from "./FaqSection.module.css";

interface FaqSectionProps {
  data: HomePageData["faq"];
}

export function FaqSection({ data }: FaqSectionProps) {
  return (
    <Section id="faq">
      <Container narrow>
        <Reveal className={styles.header}>
          <p className="eyebrow">{data.eyebrow}</p>
          <h2 className="section-title">{data.heading}</h2>
        </Reveal>
        <FaqAccordion items={data.items} />
      </Container>
    </Section>
  );
}
