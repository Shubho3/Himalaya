import type { Metadata } from "next";
import {
  CategorySpotlightSection,
  ComparisonTableSection,
  CoolingScienceSection,
  FaqSection,
  HeroSection,
  InquirySection,
  ModelsShowcaseSection,
  OperationsSection,
} from "@/components/sections";
import { desertCoolerModels } from "@/data/coolers";
import { homePageData } from "@/data/home";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: homePageData.seo.title,
  description: homePageData.seo.description,
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <HeroSection data={homePageData.hero} />
      <CategorySpotlightSection data={homePageData.categorySpotlight} />
      <ModelsShowcaseSection
        data={homePageData.modelsSection}
        models={desertCoolerModels}
      />
      <OperationsSection data={homePageData.operations} />
      <CoolingScienceSection data={homePageData.science} />
      <ComparisonTableSection
        data={homePageData.comparison}
        models={desertCoolerModels}
      />
      <FaqSection data={homePageData.faq} />
      <InquirySection data={homePageData.inquiry} />
    </>
  );
}
