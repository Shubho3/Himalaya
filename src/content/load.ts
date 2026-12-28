import rawDefault from "@/content/default.json";
import { siteContentSchema, type SiteContent } from "@/content/schema";

const parsed = siteContentSchema.safeParse(rawDefault);

if (!parsed.success) {
  throw new Error(
    `Invalid src/content/default.json:\n${parsed.error.issues
      .map((i) => `- ${i.path.join(".")}: ${i.message}`)
      .join("\n")}`,
  );
}

export const defaultContent: SiteContent = parsed.data;

export function loadSiteContent(): SiteContent {
  return defaultContent;
}
