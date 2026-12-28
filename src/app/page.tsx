import { HomeShowcase } from "@/components/sections/HomeShowcase";
import { loadSiteContent } from "@/content/load";

export default function HomePage() {
  const initialContent = loadSiteContent();
  return <HomeShowcase initialContent={initialContent} />;
}
