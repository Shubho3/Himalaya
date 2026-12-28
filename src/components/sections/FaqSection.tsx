"use client";

import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { cn } from "@/lib/cn";
import styles from "./FaqSection.module.css";

function renderLines(text: string) {
  return text.split("\n").map((line, i) => (
    <span key={i}>
      {i > 0 ? <br /> : null}
      {line}
    </span>
  ));
}

export function FaqSection() {
  const { content } = useSiteContent();

  return (
    <section className="band" id="faq">
      <div className={cn("in", styles.inner)}>
        <h2>{content.faq.title}</h2>
        <div>
          {content.faq.items.map((item, idx) => (
            <details
              key={`${item.q}-${idx}`}
              className={styles.item}
              open={idx === 0}
            >
              <summary className={styles.summary}>{item.q}</summary>
              <p className={styles.answer}>{renderLines(item.a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
