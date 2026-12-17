import Image from "next/image";
import Reveal from "@/components/Reveal";
import { STORY_CHAPTERS, type StoryBlock, type StoryChapter, type StoryPhoto } from "@/data/story";

const TONE: Record<StoryChapter["tone"], string> = {
  light: "bg-cream",
  tint: "bg-cream-dim",
  dark: "bg-navy",
};

/** Renders **bold** segments; everything else is plain text. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold text-navy">
            {part}
          </strong>
        ) : (
          part
        )
      )}
    </>
  );
}

function Photo({ photo, tilt, narrow }: { photo: StoryPhoto; tilt?: "left" | "right"; narrow?: boolean }) {
  const rotate = tilt === "left" ? "rotate-[-2deg]" : tilt === "right" ? "rotate-[2deg]" : "";
  return (
    <figure
      className={`rounded-2xl bg-white p-3 shadow-xl shadow-navy/10 transition-transform duration-700 hover:rotate-0 ${rotate} ${
        narrow ? "mx-auto max-w-sm" : ""
      }`}
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes={narrow ? "(min-width: 640px) 24rem, 90vw" : "(min-width: 1024px) 36rem, 90vw"}
        className="h-auto w-full rounded-lg"
      />
      {photo.caption && <figcaption className="px-1 pb-1 pt-3 text-sm text-navy/60">{photo.caption}</figcaption>}
    </figure>
  );
}

function Block({ block }: { block: StoryBlock }) {
  switch (block.type) {
    case "lead":
      return (
        <Reveal>
          <p className="font-display text-2xl font-semibold leading-snug tracking-tight text-navy sm:text-3xl">
            <Inline text={block.text} />
          </p>
        </Reveal>
      );
    case "p":
      return (
        <Reveal>
          <p className="text-lg leading-relaxed text-navy/75">
            <Inline text={block.text} />
          </p>
        </Reveal>
      );
    case "photo":
      return (
        <Reveal variant="scale" className="py-2">
          <Photo photo={block.photo} tilt={block.tilt} narrow={block.narrow} />
        </Reveal>
      );
    case "cards":
      return (
        <ul className="grid gap-3 sm:grid-cols-2">
          {block.items.map((item, i) => (
            <li key={item} className={i === block.items.length - 1 && block.items.length % 2 === 1 ? "sm:col-span-2" : ""}>
              <Reveal delayMs={i * 80}>
                <div className="flex items-center gap-3 rounded-2xl border border-navy/8 bg-white p-4 text-[15px] font-medium text-navy shadow-sm">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-soft text-xs font-bold text-red">
                    {i + 1}
                  </span>
                  {item}
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      );
    case "results":
      return (
        <div className="grid gap-6 py-2 sm:grid-cols-2">
          {block.items.map((item, i) => (
            <Reveal key={item.label} delayMs={i * 120} variant={i === 0 ? "left" : "right"}>
              <p className="mb-3 inline-flex rounded-2xl bg-red px-4 py-1.5 text-sm font-semibold leading-snug text-white shadow-sm shadow-red/30">
                {item.label}
              </p>
              <Photo photo={item.photo} tilt={i === 0 ? "left" : "right"} />
            </Reveal>
          ))}
        </div>
      );
  }
}

export default function StoryChapters() {
  return (
    <div id="story">
      {STORY_CHAPTERS.map((chapter) => (
        <section
          key={chapter.number}
          id={`chapter-${chapter.number}`}
          className={`relative scroll-mt-16 py-16 lg:py-24 ${TONE[chapter.tone]}`}
        >
          <div className="mx-auto grid max-w-6xl gap-8 px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-10">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Reveal>
                <span className="font-display text-6xl font-semibold leading-none text-red/25 sm:text-7xl">
                  {chapter.number}
                </span>
                <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-navy sm:text-4xl">
                  {chapter.title}
                </h2>
              </Reveal>
            </div>

            <div className="space-y-6">
              {chapter.blocks.map((block, i) => (
                <Block key={i} block={block} />
              ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
