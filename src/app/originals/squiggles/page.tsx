import type { Metadata } from "next";
import { OriginalCategoryPage } from "@/components/OriginalCategoryPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Squiggles",
};

export default function SquigglesPage() {
  return (
    <OriginalCategoryPage
      title="Squiggles"
      heroSrc="/art/squiggles-hero-v2.jpg"
      category="squiggles"
    />
  );
}
