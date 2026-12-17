import type { Metadata } from "next";
import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import StoryHero from "@/components/story/StoryHero";
import StoryChapters from "@/components/story/StoryChapters";
import StoryClosing from "@/components/story/StoryClosing";
import { canonicalUrl } from "@/lib/canonicalUrl";

const TITLE = "My Story | AngrishFrançais";
const DESCRIPTION =
  "Hitesh Sharma's story: from an 18-year-old international student in Toronto, through failed French exams and two C1 results, to founding AngrishFrançais.";

export function generateMetadata(): Metadata {
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: canonicalUrl("/my-story") },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: canonicalUrl("/my-story"),
      type: "website",
      images: [{ url: canonicalUrl("/images/founder-hitesh.jpg"), width: 610, height: 644 }],
    },
  };
}

export default function MyStoryPage() {
  return (
    <>
      <Navbar />
      {/* overflow-x-clip (not hidden): hidden would turn <main> into a scroll container and break the sticky chapter headings. */}
      <main className="flex-1 overflow-x-clip">
        <StoryHero />
        <StoryChapters />
        <StoryClosing />
      </main>
      <Footer />
    </>
  );
}
