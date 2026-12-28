import type { Metadata } from "next";
import { AdminDesk } from "@/components/admin/AdminDesk";
import { loadSiteContent } from "@/content/load";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Himalaya admin",
  description: "Browser-local demo editor for Himalaya Air Cooler content and enquiries.",
  path: "/admin",
  noIndex: true,
});

export default function AdminPage() {
  const initialContent = loadSiteContent();
  return <AdminDesk initialContent={initialContent} />;
}
