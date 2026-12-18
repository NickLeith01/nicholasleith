import type { Metadata } from "next";
import { OriginalCategoryPage } from "@/components/OriginalCategoryPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Still Life",
};

export default function StillLifePage() {
  return (
    <OriginalCategoryPage
      title="Still Life"
      heroSrc="/art/still-life-hero.jpg"
      category="still-life"
    />
  );
}
