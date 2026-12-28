"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  SiteContentProvider,
  useSiteContent,
} from "@/components/providers/SiteContentProvider";
import type { SectionId, SiteContent } from "@/content/schema";
import { BuildSection } from "./BuildSection";
import { ClimateSection } from "./ClimateSection";
import { CompareSection } from "./CompareSection";
import { FaqSection } from "./FaqSection";
import { HeroSection } from "./HeroSection";
import { LineupSection } from "./LineupSection";
import { OrderSection } from "./OrderSection";
import { RoomSection } from "./RoomSection";

function renderSection(id: SectionId) {
  switch (id) {
    case "home":
      return <HeroSection key={id} />;
    case "coolers":
      return <LineupSection key={id} />;
    case "room":
      return <RoomSection key={id} />;
    case "climate":
      return <ClimateSection key={id} />;
    case "build":
      return <BuildSection key={id} />;
    case "order":
      return <OrderSection key={id} />;
    case "compare":
      return <CompareSection key={id} />;
    case "faq":
      return <FaqSection key={id} />;
  }
}

function ShowcaseShell() {
  const { content } = useSiteContent();

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header />
      <main id="main-content">
        {content.layout.filter((item) => item.show).map((item) => renderSection(item.id))}
      </main>
      <Footer />
    </>
  );
}

export function HomeShowcase({ initialContent }: { initialContent: SiteContent }) {
  return (
    <SiteContentProvider initialContent={initialContent}>
      <ShowcaseShell />
    </SiteContentProvider>
  );
}
