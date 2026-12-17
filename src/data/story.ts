/**
 * Content for the /my-story page: Hitesh's founder story.
 *
 * Edit the wording here; the layout lives in src/components/story/. Text is
 * plain strings; wrap a phrase in **double asterisks** to make it bold.
 * Photos are in /public/images/story/ (resized, phone metadata stripped; the
 * new certificates have the date of birth, signature and QR codes blanked,
 * like the existing /images/hitesh-tef-certificate.jpg).
 */

export type StoryPhoto = {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
};

export type StoryBlock =
  | { type: "p"; text: string }
  /** A larger, standalone line. */
  | { type: "lead"; text: string }
  | { type: "photo"; photo: StoryPhoto; tilt?: "left" | "right"; narrow?: boolean }
  /** Short phrases shown as separate cards. */
  | { type: "cards"; items: string[] }
  /** The two C1 result sheets, side by side. */
  | { type: "results"; items: { label: string; photo: StoryPhoto }[] };

export type StoryChapter = {
  number: string;
  title: string;
  /** "light" and "tint" alternate on the page; "dark" is the closing message. */
  tone: "light" | "tint" | "dark";
  blocks: StoryBlock[];
};

export const STORY_HERO = {
  titleStart: "From an 18-Year-Old With a Dream",
  titleEnd: "to a Founder With a Mission",
  tagline:
    "I wasn't born with a roadmap to success. I built one through failures, sacrifices and the courage to start again.",
  byline: "Hitesh Sharma",
  role: "Entrepreneur, Educator & Founder of Angrish Français",
  stats: [
    { value: 18, label: "Years old when he landed in Toronto" },
    { value: 6, label: "French exam attempts" },
    { value: 2, label: "C1 results: TEF & TCF Canada" },
  ],
};

const PHOTOS = {
  bakery: {
    src: "/images/story/bakery.jpg",
    alt: "Hitesh in his white bakery work shirt and dark trousers, standing in the staff room",
    caption: "The bakery years.",
    width: 1000,
    height: 1450,
  },
  studying: {
    src: "/images/story/studying-french.jpg",
    alt: "A French grammar workbook open on a blue desk outdoors, with handwritten answers about the verb aller",
    caption: "Practice, one exercise at a time.",
    width: 1000,
    height: 1333,
  },
  reading: {
    src: "/images/story/reading-french.jpg",
    alt: "A hand holding open a French book beside a window",
    caption: "Studying in French.",
    width: 900,
    height: 1259,
  },
  tefBefore: {
    src: "/images/story/tef-2025-09.jpg",
    alt: "Hitesh's TEF Canada result sheet from 29 September 2025, showing B1 and B2 levels",
    caption: "TEF Canada, 29 September 2025: B1 and B2. Not yet.",
    width: 1100,
    height: 865,
  },
  tefC1: {
    src: "/images/hitesh-tef-certificate.jpg",
    alt: "Hitesh's TEF Canada result sheet from 12 November 2025, showing C1 in reading, writing and speaking",
    caption: "12 November 2025 · Toronto",
    width: 1179,
    height: 1254,
  },
  tcfC1: {
    src: "/images/story/tcf-2026-10.jpg",
    alt: "Hitesh's TCF Canada result sheet from 14 October 2026, showing C1 in listening and reading and B2 in speaking and writing",
    caption: "14 October 2026 · Ottawa",
    width: 1100,
    height: 1015,
  },
  snow: {
    src: "/images/story/snow.jpg",
    alt: "Hitesh sitting in the snow wearing headphones, looking out across a winter field at sunset",
    caption: "Still learning, still evolving.",
    width: 1200,
    height: 1370,
  },
} satisfies Record<string, StoryPhoto>;

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    number: "01",
    title: "A One-Way Ticket and a Thousand Dreams",
    tone: "light",
    blocks: [
      { type: "lead", text: "At just 18 years old, immediately after completing Grade 12, I boarded a flight from India to Toronto." },
      {
        type: "p",
        text: "Like thousands of international students, I came to Canada with dreams of building a better future, making my family proud and creating something meaningful in life.",
      },
      { type: "p", text: "I pursued Computer Engineering Technician at Sheridan College while working in a bakery for two years." },
      { type: "photo", photo: PHOTOS.bakery, tilt: "left", narrow: true },
      {
        type: "p",
        text: "Between college, work and everyday responsibilities, life taught me lessons that no classroom ever could — independence, discipline, sacrifice and the value of hard work.",
      },
      { type: "p", text: "My ambitions were always bigger than my circumstances. I just didn't know where life would take me." },
    ],
  },
  {
    number: "02",
    title: "The Decision That Changed Everything",
    tone: "tint",
    blocks: [
      { type: "lead", text: "My pursuit of Canadian permanent residency eventually took me to Halifax." },
      {
        type: "p",
        text: "Like many international students, I experienced the uncertainty of immigration, the pressure of time and the fear of an unpredictable future.",
      },
      { type: "p", text: "In 2024, I made a decision that would change the entire direction of my life." },
      { type: "lead", text: "I started learning French." },
      { type: "photo", photo: PHOTOS.studying, tilt: "right", narrow: true },
      {
        type: "p",
        text: "At the time, French was simply a backup plan for my immigration journey. Little did I know that my backup plan would eventually become the foundation of my business and my purpose in life.",
      },
    ],
  },
  {
    number: "03",
    title: "Failure Was Never the Final Chapter",
    tone: "light",
    blocks: [
      { type: "lead", text: "I failed my French examination." },
      {
        type: "p",
        text: "I experienced disappointment, frustration and self-doubt. Despite investing countless hours in preparation, I couldn't achieve the results I needed.",
      },
      { type: "photo", photo: PHOTOS.tefBefore },
      { type: "p", text: "But I refused to let an examination result define my potential." },
      {
        type: "p",
        text: "Instead of giving up, I started identifying my weaknesses, changing my approach and developing a deeper understanding of the language.",
      },
      { type: "photo", photo: PHOTOS.reading, tilt: "left", narrow: true },
      { type: "p", text: "Every unsuccessful attempt taught me something that success alone never could." },
      { type: "lead", text: "I wasn't simply learning French anymore. I was learning how to overcome failure." },
    ],
  },
  {
    number: "04",
    title: "Two Examinations. Six Attempts. Two C1 Achievements.",
    tone: "tint",
    blocks: [
      // "On November 19" in the original text; the result sheet shows the session on 12 November 2025.
      { type: "lead", text: "In November 2025, I achieved C1 in the TEF Canada examination on my third attempt." },
      { type: "p", text: "My journey didn't stop there." },
      { type: "p", text: "I went on to achieve C1 in the TCF Canada examination, also on my third attempt." },
      {
        type: "results",
        items: [
          { label: "TEF Canada — C1 in reading, writing and speaking", photo: PHOTOS.tefC1 },
          { label: "TCF Canada — C1 in listening and reading", photo: PHOTOS.tcfC1 },
        ],
      },
      {
        type: "p",
        text: "Behind those two achievements were four unsuccessful attempts, countless hours of preparation, sacrifices and an unwavering determination to succeed.",
      },
      {
        type: "p",
        text: "These results were more than language certifications. They represented everything I had learned about resilience, consistency and believing in myself when the results weren't in my favour.",
      },
      {
        type: "p",
        text: "Having personally navigated both examinations, I understand the challenges students face — not merely from a teacher's perspective, but from the perspective of someone who has lived through them.",
      },
    ],
  },
  {
    number: "05",
    title: "Turning My Struggle Into Someone Else's Opportunity",
    tone: "light",
    blocks: [
      { type: "p", text: "Throughout my French journey, I realised how many students were struggling with the same problems I had faced." },
      {
        type: "cards",
        items: [
          "A lack of direction",
          "Confusing learning methods",
          "Examination pressure",
          "Repeated failures",
          "Uncertainty about where to begin",
        ],
      },
      { type: "p", text: "I wanted to become the mentor I wished I had when I started." },
      { type: "lead", text: "That vision became **Angrish Français.**" },
      {
        type: "p",
        text: "I didn't want to create just another French language institute. I wanted to build a structured learning ecosystem where students receive the guidance, resources and mentorship they need to progress with confidence.",
      },
      { type: "p", text: "What began as a personal struggle gradually transformed into a business driven by purpose." },
      { type: "p", text: "Every student who achieves their desired result reminds me why I started." },
      { type: "p", text: "Their victories are no longer just their own. They are part of the mission I am building." },
    ],
  },
  {
    number: "06",
    title: "The Entrepreneur Behind the Educator",
    tone: "tint",
    blocks: [
      { type: "lead", text: "My vision extends far beyond teaching French." },
      {
        type: "p",
        text: "I believe entrepreneurship is about identifying problems, creating meaningful solutions and building something that positively impacts people's lives.",
      },
      {
        type: "p",
        text: "Through Angrish Français, my ambition is to transform the way people learn languages by combining education, technology, innovation and personalised mentorship.",
      },
      {
        type: "p",
        text: "I aspire to build a globally recognised educational brand that empowers thousands of individuals to achieve their goals, regardless of where they come from or how many times they have failed.",
      },
      { type: "photo", photo: PHOTOS.snow, narrow: true },
      { type: "lead", text: "I am not building simply for today. I am building for the future." },
      { type: "p", text: "I am still learning, still evolving and still chasing dreams that are bigger than anything I have accomplished so far." },
    ],
  },
];

/** Chapter 07, the closing message, is laid out specially (see StoryClosing). */
export const STORY_CLOSING = {
  number: "07",
  title: "A Personal Message From Me to You",
  intro:
    "If you are reading this after failing an examination, questioning your abilities or feeling uncertain about your future, remember that your current circumstances do not determine your final destination.",
  lines: ["I have experienced failure.", "I have questioned my abilities.", "I have had to start again."],
  turn: "But every time life gave me a reason to stop, I found another reason to continue.",
  why: [
    "I started learning French because I wanted to change my future.",
    "Today, I am building Angrish Français because I want to help thousands of others change theirs.",
  ],
  chain: [
    "My failures became my lessons.",
    "My lessons became my strength.",
    "My strength became my purpose.",
    "And my purpose became Angrish Français.",
  ],
  notTheEnd: "This is not the end of my story.",
  beginning: "This is only the beginning.",
  signoff: { name: "Hitesh Sharma", role: "Founder & Entrepreneur", company: "Angrish Français" },
  motto: "Trust the process. Consistency beats talent.",
};
