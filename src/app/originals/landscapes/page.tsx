import type { Metadata } from "next";
import { OriginalCategoryPage } from "@/components/OriginalCategoryPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Landscapes",
};

export default function LandscapesPage() {
  return (
    <OriginalCategoryPage
      title="Landscapes"
      heroSrc="/art/originals-hero.jpg"
      category="landscapes"
    />
  );
}
