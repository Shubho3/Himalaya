import { ButtonLink, Container, Section } from "@/components/ui";
import { Reveal } from "@/components/motion";
import type { HomePageData } from "@/types";
import styles from "./InquirySection.module.css";

interface InquirySectionProps {
  data: HomePageData["inquiry"];
}

export function InquirySection({ data }: InquirySectionProps) {
  return (
    <Section id="inquire" compact>
      <Container>
        <Reveal className={styles.panel}>
          <p className="eyebrow">{data.eyebrow}</p>
          <h2 className={`section-title ${styles.heading}`}>{data.heading}</h2>
          <p className={`lead ${styles.body}`}>{data.body}</p>
          <div className={styles.actions}>
            <ButtonLink
              id="inquiry-primary-cta"
              href={data.primaryCta.href}
              variant={data.primaryCta.variant}
            >
              {data.primaryCta.label}
            </ButtonLink>
            <ButtonLink
              id="inquiry-secondary-cta"
              href={data.secondaryCta.href}
              variant={data.secondaryCta.variant}
            >
              {data.secondaryCta.label}
            </ButtonLink>
          </div>
          <p className={styles.note}>{data.note}</p>
        </Reveal>
      </Container>
    </Section>
  );
}
