import Image from "next/image";
import Link from "next/link";
import { ArrowDown, BookOpen } from "lucide-react";
import CountUp from "@/components/CountUp";
import { STORY_HERO } from "@/data/story";

export default function StoryHero() {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="bg-dot-grid-light pointer-events-none absolute inset-0" />
      <div className="hero-blob pointer-events-none absolute -right-32 -top-32 h-[30rem] w-[30rem] rounded-full bg-red/35 blur-3xl" />
      <div className="hero-blob pointer-events-none absolute -bottom-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-blue/30 blur-3xl [animation-delay:-8s]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:pb-24 lg:pt-20">
        <div>
          <p className="program-rise inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white/75">
            <BookOpen className="h-4 w-4 text-blue-soft" />
            My story
          </p>
          <h1 className="program-rise mt-6 font-display text-[2.4rem] font-semibold leading-[1.08] tracking-tight [animation-delay:80ms] sm:text-6xl">
            {STORY_HERO.titleStart}
            <br />
            <span className="italic text-blue-soft/90">{STORY_HERO.titleEnd}</span>
          </h1>
          <p className="program-rise mt-6 max-w-xl text-lg italic leading-relaxed text-white/70 [animation-delay:160ms]">
            {STORY_HERO.tagline}
          </p>

          <p className="program-rise mt-6 text-sm text-white/60 [animation-delay:200ms]">
            <span className="font-semibold text-white">{STORY_HERO.byline}</span>
            <span aria-hidden="true"> — </span>
            {STORY_HERO.role}
          </p>

          <dl className="program-rise mt-9 grid max-w-xl grid-cols-3 gap-px overflow-hidden rounded-2xl bg-white/10 [animation-delay:260ms]">
            {STORY_HERO.stats.map((s, i) => (
              <div key={s.label} className="flex flex-col-reverse bg-navy-light/70 p-4">
                <dt className="mt-1 text-xs leading-snug text-white/60">{s.label}</dt>
                <dd>
                  <CountUp
                    end={s.value}
                    delayMs={400 + i * 120}
                    duration={1400}
                    className="font-display text-3xl font-semibold"
                  />
                </dd>
              </div>
            ))}
          </dl>

          <Link
            href="#chapter-01"
            className="program-rise group mt-9 inline-flex items-center gap-2 text-sm font-semibold text-white/80 transition-colors [animation-delay:340ms] hover:text-white"
          >
            Read the story
            <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-1" />
          </Link>
        </div>

        <div className="program-rise relative mx-auto w-full max-w-sm [animation-delay:200ms] lg:max-w-md">
          <figure className="rotate-[2deg] rounded-2xl bg-white p-3 shadow-2xl shadow-black/40 transition-transform duration-700 hover:rotate-0">
            <Image
              src="/images/founder-hitesh.jpg"
              alt="Hitesh Sharma, founder of Angrish Français, smiling"
              width={610}
              height={644}
              sizes="(min-width: 1024px) 28rem, 24rem"
              className="h-auto w-full rounded-lg"
              priority
            />
            <figcaption className="px-1 pb-1 pt-3 text-sm font-semibold text-navy">
              {STORY_HERO.byline}
              <span className="font-normal text-navy/55"> · Founder, Angrish Français</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
