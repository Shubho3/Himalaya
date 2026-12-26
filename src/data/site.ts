import type { SiteConfig } from "@/types";

export const siteConfig: SiteConfig = {
  name: "Himalaya Air Cooler",
  shortName: "Himalaya",
  tagline: "Assembled with imported components. Bulk supply and logistics handled end-to-end.",
  description:
    "Himalaya Air Cooler manufactures and assembles high-airflow desert air coolers from imported components, fulfilling bulk orders with complete end-to-end logistics for customers across India.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_IN",
  email: "info@himalayaaircooler.example",
  phoneLabel: "Add verified sales / support number in src/data/site.ts",
  hoursLabel: "Monday – Saturday, 10:00 AM – 6:30 PM IST",
  regionLabel: "India (update showroom address in src/data/site.ts)",
  social: [
    { label: "GitHub", href: "https://github.com/Shubho3/Himalaya" },
  ],
};
