import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import Reveal from "@/components/Reveal";
import { CONTACT_INFO } from "@/data/contact";
import { STORY_CLOSING as C } from "@/data/story";

/** Staircase indent for the four-line "failures became lessons" chain (desktop only). */
const STEP = ["", "sm:ml-8", "sm:ml-16", "sm:ml-24"];

export default function StoryClosing() {
  return (
    <section id={`chapter-${C.number}`} className="relative scroll-mt-16 overflow-hidden bg-navy py-20 text-white lg:py-28">
      <div className="bg-dot-grid-light pointer-events-none absolute inset-0" />
      <div className="hero-blob pointer-events-none absolute -right-32 top-0 h-[26rem] w-[26rem] rounded-full bg-red/30 blur-3xl" />

      <div className="relative mx-auto max-w-3xl px-6 lg:px-10">
        <Reveal>
          <span className="font-display text-6xl font-semibold leading-none text-white/15 sm:text-7xl">{C.number}</span>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{C.title}</h2>
          <p className="mt-7 text-lg leading-relaxed text-white/75">{C.intro}</p>
        </Reveal>

        <div className="mt-10 space-y-2 border-l-2 border-blue-soft/40 pl-5">
          {C.lines.map((line, i) => (
            <Reveal key={line} delayMs={i * 100}>
              <p className="font-display text-xl text-white sm:text-2xl">{line}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8">
          <p className="text-lg leading-relaxed text-white/75">{C.turn}</p>
          {C.why.map((line) => (
            <p key={line} className="mt-4 text-lg leading-relaxed text-white/75">
              {line}
            </p>
          ))}
        </Reveal>

        <div className="mt-14 space-y-4">
          {C.chain.map((line, i) => (
            <Reveal key={line} delayMs={i * 120} className={STEP[i]}>
              <p
                className={`font-display text-2xl font-semibold leading-snug sm:text-3xl ${
                  i === C.chain.length - 1 ? "italic text-blue-soft" : "text-white"
                }`}
              >
                {line}
              </p>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14">
          <p className="text-lg text-white/75">{C.notTheEnd}</p>
          <p className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{C.beginning}</p>
        </Reveal>

        <Reveal className="mt-12">
          <div className="flex items-center gap-4">
            <Image
              src="/images/founder-hitesh.jpg"
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 rounded-full object-cover object-top ring-2 ring-white/30"
            />
            <div>
              <p className="font-display text-xl font-semibold">— {C.signoff.name}</p>
              <p className="text-sm text-white/60">
                {C.signoff.role}
                <br />
                {C.signoff.company}
              </p>
            </div>
          </div>
          <p className="mt-6 text-sm italic text-white/55">{C.motto}</p>
        </Reveal>

        <Reveal className="mt-12 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/courses"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-red px-7 py-3 text-sm font-semibold text-white shadow-sm shadow-red/30 transition-all duration-300 hover:bg-red-dark hover:shadow-md hover:shadow-red/40"
          >
            See the courses
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={CONTACT_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            <MessageCircle className="h-4 w-4" />
            Message us on WhatsApp
          </a>
        </Reveal>
      </div>
    </section>
  );
}
