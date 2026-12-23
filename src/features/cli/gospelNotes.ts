export interface QuietVerse {
  text: string;
  reference: string;
  keywords: string[];
}

export const GOOD_NEWS_NOTE = {
  fileName: ".light",
  title: "Good News",
  subtitle: "A quiet note, if you were looking",
  lines: [
    "Software breaks and we spend hours patching it. Life can feel a bit like that too — no matter how carefully we build, something is still missing.",
    "The Good News is that God did not wait for us to fix ourselves. Out of pure love, Jesus stepped into our brokenness, took the weight of our sin on the cross, and rose again so we could be forgiven, made new, and brought back to Him.",
    "It is not something earned by good code or good deeds — it is a gift of grace, received by faith."
  ],
  verse:
    "For God so loved the world, that he gave his only Son, that whoever believes in him should not perish but have eternal life.",
  reference: "John 3:16"
} as const;

export const QUIET_VERSES: readonly QuietVerse[] = [
  {
    text: "The light shines in the darkness, and the darkness has not overcome it.",
    reference: "John 1:5",
    keywords: ["light", "darkness", "hope"]
  },
  {
    text: "Come to me, all who labor and are heavy laden, and I will give you rest.",
    reference: "Matthew 11:28",
    keywords: ["rest", "peace", "tired", "heavy"]
  },
  {
    text: "My grace is sufficient for you, for my power is made perfect in weakness.",
    reference: "2 Corinthians 12:9",
    keywords: ["grace", "strength", "weakness"]
  },
  {
    text: "The Lord is my shepherd; I shall not want.",
    reference: "Psalm 23:1",
    keywords: ["peace", "shepherd", "psalm"]
  },
  {
    text: "Be still, and know that I am God.",
    reference: "Psalm 46:10",
    keywords: ["still", "stillness", "peace", "quiet"]
  },
  {
    text: "But God shows his love for us in that while we were still sinners, Christ died for us.",
    reference: "Romans 5:8",
    keywords: ["love", "gospel", "good news", "cross", "jesus"]
  },
  {
    text: "For by grace you have been saved through faith. And this is not your own doing; it is the gift of God.",
    reference: "Ephesians 2:8–9",
    keywords: ["grace", "faith", "gift", "saved"]
  },
  {
    text: "I am the way and the truth and the life.",
    reference: "John 14:6",
    keywords: ["way", "truth", "life", "jesus"]
  },
  {
    text: "For God so loved the world, that he gave his only Son, that whoever believes in him should not perish but have eternal life.",
    reference: "John 3:16",
    keywords: ["love", "gospel", "good news", "john 3:16", "eternal"]
  }
];

export function getDayVerse(date: Date = new Date()): QuietVerse {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / 86_400_000);
  return QUIET_VERSES[Math.abs(dayOfYear) % QUIET_VERSES.length];
}
