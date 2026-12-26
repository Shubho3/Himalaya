import { Container, Section } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { coolerComparisonMap } from "@/data/coolers";
import type { CoolerModel, HomePageData } from "@/types";
import styles from "./ComparisonTableSection.module.css";

interface ComparisonTableSectionProps {
  data: HomePageData["comparison"];
  models: CoolerModel[];
}

export function ComparisonTableSection({
  data,
  models,
}: ComparisonTableSectionProps) {
  return (
    <Section id="compare" tone="surface">
      <Container>
        <Reveal className={styles.header}>
          <p className="eyebrow">{data.eyebrow}</p>
          <h2 className="section-title">{data.heading}</h2>
          <p className="lead">{data.summary}</p>
        </Reveal>

        <Reveal delay={0.08}>
          <div className={styles.tableWrap} data-lenis-prevent>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Specification</th>
                  {models.map((model) => (
                    <th key={model.id} scope="col">
                      {model.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row) => (
                  <tr key={row.key}>
                    <th scope="row" className={styles.rowLabel}>
                      {row.label}
                    </th>
                    {models.map((model) => {
                      const values = coolerComparisonMap[model.id];
                      return (
                        <td key={model.id + row.key} className={styles.cellValue}>
                          {values ? values[row.key] : "—"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
