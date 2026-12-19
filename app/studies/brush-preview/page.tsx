import type { Metadata } from "next";
import BrushPreview from "@/components/personal/BrushPreview";

export const metadata: Metadata = {
  title: "Brush preview | Kumma",
  robots: { index: false, follow: false },
};

// A working page for checking the eight characters' stroke order. Not linked
// and not in the sitemap; removed once the order is approved.
export default function Page() {
  return <BrushPreview />;
}
