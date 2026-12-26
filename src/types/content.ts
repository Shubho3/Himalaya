export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  url: string;
  locale: string;
  email: string;
  phoneLabel: string;
  hoursLabel: string;
  regionLabel: string;
  social: {
    label: string;
    href: string;
  }[];
}

export interface CtaLink {
  label: string;
  href: string;
  variant?: "primary" | "secondary" | "ghost";
}

export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export type CoolerCategory = "desert" | "personal" | "tower" | "commercial";

export interface CoolerSpecRow {
  label: string;
  value: string;
}

export interface CoolerModel {
  id: string;
  name: string;
  series: string;
  category: CoolerCategory;
  bestFor: string;
  summary: string;
  image: ImageAsset;
  highlights: {
    tankCapacity: string;
    roomCoverage: string;
    airThrow: string;
    powerInput: string;
  };
  specs: CoolerSpecRow[];
  features: string[];
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
}

export interface FeatureHighlight {
  id: string;
  index: string;
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface OperationStep {
  id: string;
  index: string;
  title: string;
  description: string;
  detail: string;
}

export interface HomePageData {
  seo: {
    title: string;
    description: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCta: CtaLink;
    secondaryCta: CtaLink;
    image: ImageAsset;
    stats: StatItem[];
  };
  categorySpotlight: {
    eyebrow: string;
    heading: string;
    paragraphs: string[];
    points: string[];
    image: ImageAsset;
    caption: string;
  };
  modelsSection: {
    eyebrow: string;
    heading: string;
    summary: string;
    ctaLabel: string;
    bulkNote: string;
  };
  operations: {
    eyebrow: string;
    heading: string;
    summary: string;
    steps: OperationStep[];
    assurancePoints: string[];
  };
  science: {
    eyebrow: string;
    heading: string;
    summary: string;
    items: FeatureHighlight[];
  };
  comparison: {
    eyebrow: string;
    heading: string;
    summary: string;
    rows: {
      label: string;
      key:
        | "tankCapacity"
        | "roomCoverage"
        | "airThrow"
        | "powerInput"
        | "padMedia"
        | "inverterReady"
        | "fanSize"
        | "waterIndicator";
    }[];
  };
  faq: {
    eyebrow: string;
    heading: string;
    items: FaqItem[];
  };
  inquiry: {
    eyebrow: string;
    heading: string;
    body: string;
    note: string;
    primaryCta: CtaLink;
    secondaryCta: CtaLink;
  };
}
