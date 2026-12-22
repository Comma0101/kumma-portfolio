import type { Metadata } from "next";
import Film from "@/components/personal/Film";
import { JsonLd, homeLd } from "@/components/seo/JsonLd";

const description =
  "Kumma Wu explores consciousness, self-awareness, and imagination through writing, software, and visual experiments, seeking to live with love.";

export const metadata: Metadata = {
  title: { absolute: "Kumma Wu" },
  description,
  alternates: { canonical: "https://kumma.me" },
  openGraph: {
    title: "Kumma Wu",
    description,
    url: "https://kumma.me",
    siteName: "Kumma Wu",
    type: "profile",
    images: ["/art/film/share.png"],
  },
  twitter: {
    card: "summary_large_image",
    site: "@Comma_9fie",
    creator: "@Comma_9fie",
    title: "Kumma Wu",
    description,
    images: ["/art/film/share.png"],
  },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={homeLd} />
      <Film />
    </>
  );
}
