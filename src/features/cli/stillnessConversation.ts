import { STILLNESS_CHAPTERS, type BookChapter } from "./stillnessBook";

export type BackgroundId =
  | "hindu"
  | "muslim"
  | "sikh"
  | "jain_buddhist"
  | "christian"
  | "exploring"
  | "unspecified";

export type NeedId = "peace" | "clarity" | "grace" | "belonging" | "strength";

export interface BackgroundProfile {
  id: BackgroundId;
  label: string;
  shortHint: string;
  bridge: string;
  bookNote: string;
  gospelHeadline: string;
  gospelText: string;
  gospelVerse: {
    text: string;
    reference: string;
  };
  honestQuestion: {
    question: string;
    answer: string;
  };
  keywords: string[];
}

export interface NeedOption {
  id: NeedId;
  label: string;
  responseLine: string;
  stepAction: string;
  keywords: string[];
}

export const BACKGROUND_PROFILES: BackgroundProfile[] = [
  {
    id: "hindu",
    label: "Hindu",
    shortHint: "Dharma, shanti & devotion",
    bridge:
      "There is something deeply noble in seeking shanti, truth, and dharma — living in harmony with the purpose we were made for. Yet many of us carry the quiet weight of wondering if we have ever done enough good to truly rest. The message of Jesus isn't about rejecting love for your family or your desire to live rightly — it points to a Creator who came close out of pure love, lifting the burden of earning mercy so you can walk in peace.",
    bookNote:
      "Where the heart longs for dharma (purpose) and shanti (peace), Jesus offers both — not as an endless cycle of proving yourself, but as a gift of grace received in trust.",
    gospelHeadline: "Grace, not an endless debt",
    gospelText:
      "The Good News of God's Kingdom is that peace with the Creator does not depend on counting enough good karma or achieving perfection. In Jesus, God stepped into our world, carried the weight of our sin on the cross, rose again, and offers forgiveness and new life as a free gift.",
    gospelVerse: {
      text: "For by grace you have been saved through faith. And this is not your own doing; it is the gift of God.",
      reference: "Ephesians 2:8"
    },
    honestQuestion: {
      question: "Does knowing Jesus mean disrespecting my family or culture?",
      answer:
        "No. Jesus Himself commanded us to honor our parents and love our neighbors deeply. Following Him isn't about erasing your heritage or turning cold toward home — it is about knowing the Creator who loves you and brings real shanti into how you love the people around you."
    },
    keywords: [
      "hindu",
      "hinduism",
      "temple",
      "mandir",
      "dharma",
      "karma",
      "shanti",
      "krishna",
      "shiva",
      "rama",
      "ganesh",
      "gita",
      "puja",
      "sanatan",
      "bhakti"
    ]
  },
  {
    id: "muslim",
    label: "Muslim",
    shortHint: "One God, prayer & mercy",
    bridge:
      "Honoring the One God with sincere prayer, mercy, and devotion carries deep dignity. In heavy seasons, the heart longs to know God's mercy (rahmah) not just from a distance, but close and certain. Christians revere Jesus (Isa) as God's living Word who reveals the Creator's mercy face to face — welcoming weary hearts into peace and assurance.",
    bookNote:
      "To a heart that honors the greatness and mercy of God, these pages share how Jesus walked among us to make peace with the Creator personal and assured.",
    gospelHeadline: "God's mercy made certain",
    gospelText:
      "The Kingdom of God reveals that the One Creator is both completely just and astonishingly merciful. Through Jesus (Isa), God Himself made the way for our sins to be truly paid for and forgiven — so you do not have to live in constant fear of never measuring up.",
    gospelVerse: {
      text: "But God shows his love for us in that while we were still sinners, Christ died for us.",
      reference: "Romans 5:8"
    },
    honestQuestion: {
      question: "Why the cross instead of God simply forgiving?",
      answer:
        "A good judge doesn't shrug off real wrong, yet a loving Father refuses to lose His children. Christians believe the cross is where justice and mercy met — God didn't lower His holiness; He paid the cost Himself so forgiveness could be both just and sure."
    },
    keywords: [
      "muslim",
      "islam",
      "allah",
      "quran",
      "mosque",
      "masjid",
      "namaz",
      "salah",
      "ramadan",
      "dua",
      "isa",
      "rahmah",
      "salam"
    ]
  },
  {
    id: "sikh",
    label: "Sikh",
    shortHint: "Truth, humility & seva",
    bridge:
      "A life shaped by truth, humility, justice, and seva (selfless service) carries real beauty. Yet even while pouring yourself out for others, it is natural to feel weary or search for a strength deeper than willpower. Jesus spoke of the One Creator as a faithful Father who came not to be served, but to serve — and offers to restore your soul from within.",
    bookNote:
      "For a heart that treasures truth, equality, and selfless service (seva), these words introduce a Shepherd who serves the weary and renews inner strength.",
    gospelHeadline: "The King who came to serve",
    gospelText:
      "In the Kingdom of God, greatness looks like humility and love. Jesus lived the truest life of seva — welcoming the forgotten, breaking down walls of pride, and laying down His own life to restore us to the One Creator by grace.",
    gospelVerse: {
      text: "For even the Son of Man came not to be served but to serve, and to give his life as a ransom for many.",
      reference: "Mark 10:45"
    },
    honestQuestion: {
      question: "If I already try to live truthfully and do seva, why do I need Jesus?",
      answer:
        "Goodness and service are deeply honorable — they reflect God's own heart. Yet even our best efforts cannot heal the brokenness inside us or erase past wrongs. Jesus offers the root of new life: first being loved and restored by God, so service overflows from gratitude rather than exhaustion."
    },
    keywords: [
      "sikh",
      "sikhism",
      "waheguru",
      "gurdwara",
      "guru",
      "seva",
      "langar",
      "granth",
      "punjabi",
      "sat"
    ]
  },
  {
    id: "jain_buddhist",
    label: "Jain / Buddhist",
    shortHint: "Compassion, ahimsa & stillness",
    bridge:
      "Seeking stillness, compassion (ahimsa), and release from inner restlessness takes real honesty and discipline. Life really is marked by pain and heavy attachment. What moved many who first heard Jesus was discovering a God who does not merely show a way to detach from sorrow — He steps right into human suffering, weeps with the hurting, and promises a day when pain ends completely.",
    bookNote:
      "To a heart longing for compassion and stillness amid inner turmoil, these passages point to a living peace that holds you right inside the storm.",
    gospelHeadline: "A love that heals suffering",
    gospelText:
      "The Kingdom of God does not ask you to numb your heart to survive pain. Jesus entered our suffering willingly, conquered death when He rose again, and promises a restored creation where compassion triumphs and every tear is wiped away.",
    gospelVerse: {
      text: "He will wipe away every tear from their eyes, and death shall be no more, neither shall there be mourning, nor crying, nor pain anymore.",
      reference: "Revelation 21:4"
    },
    honestQuestion: {
      question: "Why does Jesus speak of love and longing instead of pure detachment?",
      answer:
        "Suffering hurts precisely because love matters so deeply. Rather than erasing desire and love to avoid pain, Jesus heals what makes love painful — selfishness, guilt, and death — inviting you into a joy that cannot be stolen."
    },
    keywords: [
      "jain",
      "jainism",
      "buddhist",
      "buddhism",
      "buddha",
      "ahimsa",
      "mahavir",
      "meditation",
      "nonviolence",
      "detachment",
      "nirvana",
      "moksha",
      "zen",
      "dhamma"
    ]
  },
  {
    id: "christian",
    label: "Christian",
    shortHint: "Already walking with Jesus",
    bridge:
      "Even when you already know the story of Jesus, life's pressures can make His voice feel faint or distant. You do not have to keep up a strong face here — His mercy is fresh again this morning, and He meets His own with the same gentleness as on day one.",
    bookNote:
      "A quiet reminder of what is already true in Christ — you are held, forgiven, and invited to walk with calm purpose today.",
    gospelHeadline: "Back to the simple grace of Jesus",
    gospelText:
      "The Kingdom of God still belongs to the humble and weary — not the polished. Jesus hasn't grown tired of your prayers; His cross already settled your standing, and His mercy meets you fresh right where you are.",
    gospelVerse: {
      text: "My grace is sufficient for you, for my power is made perfect in weakness.",
      reference: "2 Corinthians 12:9"
    },
    honestQuestion: {
      question: "What if I feel spiritually dry or ashamed to come back?",
      answer:
        "Remember the father in Jesus' story of the prodigal son — he didn't wait at the door with a lecture; he ran while his child was still far off. Honesty, even a whispered 'Lord, help me begin again,' is enough."
    },
    keywords: ["christian", "jesus", "christ", "church", "bible", "pastor", "prayer", "gospel"]
  },
  {
    id: "exploring",
    label: "No religion / Exploring",
    shortHint: "Honest questions, no labels",
    bridge:
      "I genuinely respect honest questions and not settling for easy clichés. You don't have to believe everything — or pretend to — just to pause and read words that have steadied weary people across centuries. Take only what feels true, at your own pace.",
    bookNote:
      "No jargon, no pressure — just grounded words about hope, meaning, and the One who invites honest seekers to simply 'come and see.'",
    gospelHeadline: "An invitation, not a demand",
    gospelText:
      "The Kingdom of God isn't about shutting off your mind or repeating slogans. It centers on a real person in history — Jesus of Nazareth — whose life, teaching, cross, and resurrection have reshaped millions of lives with real hope, grace, and purpose.",
    gospelVerse: {
      text: "You will seek me and find me, when you seek me with all your heart.",
      reference: "Jeremiah 29:13"
    },
    honestQuestion: {
      question: "How do I explore this honestly without blindly believing?",
      answer:
        "Start small and read for yourself — the Gospel of John takes about an hour and lets Jesus speak in His own words. Ask honest questions, notice what resonates with reality, and stay open to whatever is actually true."
    },
    keywords: [
      "atheist",
      "agnostic",
      "none",
      "no religion",
      "spiritual",
      "exploring",
      "unsure",
      "not religious",
      "irreligious",
      "curious",
      "skeptic",
      "science",
      "logic"
    ]
  },
  {
    id: "unspecified",
    label: "Skip",
    shortHint: "Continue without saying",
    bridge:
      "Thank you for trusting me with that. Wherever you come from in life or belief, you deserve to be heard without judgment — and reminded that your story carries real meaning and hope.",
    bookNote:
      "Written simply for the season you are in right now — calm words of hope, mercy, and purpose from the Scriptures.",
    gospelHeadline: "The Kingdom of God in Jesus",
    gospelText:
      "God's Kingdom is not a heavy ladder to climb by perfection or fear. It drew near when the Creator came close in Jesus — carrying our sin and sorrow on the cross, rising to life again, and opening the door home by pure grace.",
    gospelVerse: {
      text: "For God so loved the world, that he gave his only Son, that whoever believes in him should not perish but have eternal life.",
      reference: "John 3:16"
    },
    honestQuestion: {
      question: "What does it actually mean to know Jesus?",
      answer:
        "Not joining a club or memorizing rules — it begins with honesty: admitting you need grace, trusting that Jesus gave His life for you and rose again, and walking with Him one day at a time."
    },
    keywords: ["skip", "prefer not", "private", "rather not", "pass"]
  }
];

export const NEED_OPTIONS: NeedOption[] = [
  {
    id: "peace",
    label: "Real peace for my mind",
    responseLine: "You don't have to silence every storm before peace can guard your heart.",
    stepAction: "Take five slow minutes today with nothing to fix — hand one worry over in quiet honesty.",
    keywords: ["peace", "calm", "quiet", "rest", "shanti", "sleep", "relax", "still"]
  },
  {
    id: "clarity",
    label: "Clarity & purpose",
    responseLine: "Purpose rarely arrives as a ten-year blueprint; it unfolds one faithful step at a time.",
    stepAction: "Write down one small good thing you can do with care today, and trust the next turn to unfold.",
    keywords: ["clarity", "purpose", "direction", "path", "dharma", "future", "plan", "meaning"]
  },
  {
    id: "grace",
    label: "A fresh start & grace",
    responseLine: "You are not defined by your worst chapter — mercy is stronger than regret.",
    stepAction: "Release the habit of replaying yesterday; receive today as an unwritten page.",
    keywords: ["fresh", "start", "grace", "forgive", "mercy", "clean", "new", "regret", "guilt"]
  },
  {
    id: "belonging",
    label: "To feel seen & not alone",
    responseLine: "Being quietly known and still loved completely changes how heavy a room feels.",
    stepAction: "Reach out to one person you trust today — even with a simple honest 'hey, thinking of you.'",
    keywords: ["seen", "alone", "lonely", "love", "belong", "friend", "understood", "heard", "care"]
  },
  {
    id: "strength",
    label: "Quiet strength to keep going",
    responseLine: "Strength does not mean never bending — it means letting someone hold you while you heal.",
    stepAction: "Lower the bar from 'carrying everything' to simply showing up honestly for today.",
    keywords: ["strength", "strong", "keep going", "energy", "hope", "courage", "heal", "help"]
  }
];

export function findBackground(id: BackgroundId): BackgroundProfile {
  return BACKGROUND_PROFILES.find((b) => b.id === id) ?? BACKGROUND_PROFILES[BACKGROUND_PROFILES.length - 1];
}

const HINGLISH_SITUATION_MAP: Array<{ id: BookChapter["id"]; terms: string[] }> = [
  { id: "anxiety", terms: ["tension", "darr", "dar", "ghabra", "ghabrahat", "chinta", "pareshan"] },
  { id: "weary", terms: ["thak", "thaka", "thaki", "neend", "bhaar", "bojh", "haara"] },
  { id: "purpose", terms: ["samajh nahi", "raasta", "rasta", "kya karu", "kya karoon", "bhatak", "mann nahi"] },
  { id: "lonely", terms: ["akela", "akeli", "akele", "tanha", "koi nahi"] },
  { id: "grief", terms: ["dukh", "dukhi", "dil toot", "rona", "dard", "udaas", "udas"] },
  { id: "doubt", terms: ["shak", "sawal", "bhagwan", "yakeen", "vishwas"] },
  { id: "renewal", terms: ["galti", "maaf", "maafi", "sharm", "pachtawa", "nayi shuruat"] },
  { id: "gratitude", terms: ["shukar", "shukriya", "khush", "khushi", "dhanyawad", "aashirwad"] }
];

function isCloseWord(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 4) return false;
  let diffs = 0;
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
    } else {
      diffs += 1;
      if (diffs > 1) return false;
      if (a.length > b.length) i += 1;
      else if (b.length > a.length) j += 1;
      else {
        i += 1;
        j += 1;
      }
    }
  }
  return diffs + (a.length - i) + (b.length - j) <= 1;
}

export function matchSituationSmart(input: string): { chapter: BookChapter; confident: boolean } | null {
  const normalized = input.trim().toLowerCase();
  if (!normalized || normalized.length < 2) return null;

  for (const group of HINGLISH_SITUATION_MAP) {
    if (group.terms.some((term) => normalized.includes(term))) {
      const ch = STILLNESS_CHAPTERS.find((c) => c.id === group.id);
      if (ch) return { chapter: ch, confident: true };
    }
  }

  let bestExact: BookChapter | null = null;
  let bestExactScore = 0;
  for (const chapter of STILLNESS_CHAPTERS) {
    let score = 0;
    for (const kw of chapter.keywords) {
      if (normalized.includes(kw)) {
        score += kw.includes(" ") ? 3 : 2;
      }
    }
    if (score > bestExactScore) {
      bestExactScore = score;
      bestExact = chapter;
    }
  }
  if (bestExact) return { chapter: bestExact, confident: true };

  // Lightweight typo match (edit distance <= 1) for single words >= 4 chars
  const tokens = normalized.split(/[^a-z]+/).filter((t) => t.length >= 4);
  for (const token of tokens) {
    for (const chapter of STILLNESS_CHAPTERS) {
      if (chapter.keywords.some((kw) => !kw.includes(" ") && isCloseWord(token, kw))) {
        return { chapter, confident: false };
      }
    }
  }

  return null;
}

export function isCrisisInput(input: string): boolean {
  const normalized = input.trim().toLowerCase();
  return /\b(suicide|suicidal|kill myself|end my life|want to die|self harm|self-harm|hurt myself|no reason to live|better off dead)\b/.test(
    normalized
  );
}

export function matchBackground(input: string): BackgroundProfile | null {
  const normalized = input.trim().toLowerCase();
  if (!normalized) return null;
  for (const profile of BACKGROUND_PROFILES) {
    if (profile.keywords.some((kw) => normalized.includes(kw))) {
      return profile;
    }
  }
  return null;
}

export function matchNeed(input: string): NeedOption {
  const normalized = input.trim().toLowerCase();
  for (const option of NEED_OPTIONS) {
    if (option.keywords.some((kw) => normalized.includes(kw))) {
      return option;
    }
  }
  return NEED_OPTIONS[0];
}

export function buildEmpathyReply(chapter: BookChapter, rawUserText: string): string {
  const text = rawUserText.toLowerCase();

  if (/\b(exam|exams|study|college|university|grade|result|interview)\b/.test(text)) {
    return "That kind of pressure around studies and what comes next can make it hard to even breathe properly. You are carrying far more than a single result will ever define.";
  }
  if (/\b(family|parents|mom|dad|mother|father|home|marriage)\b/.test(text)) {
    return "Family expectations and relationships hit closest to the heart. It takes quiet courage to stay loving when things feel heavy or misunderstood at home.";
  }
  if (/\b(job|work|office|boss|salary|money|career|debt)\b/.test(text)) {
    return "When work or finances weigh on your mind, it follows you home even after you close the screen. Thank you for speaking honestly about it.";
  }
  if (/\b(sleep|night|3am|2am|insomnia|exhausted|burnout|tired)\b/.test(text)) {
    return "Those late, exhausted hours can make every thought feel twice as loud. You don't have to solve everything tonight.";
  }
  if (/\b(health|sick|hospital|pain|illness)\b/.test(text)) {
    return "Walking through physical pain or health worries drains both body and spirit. I'm truly glad you paused here for a moment.";
  }

  switch (chapter.id) {
    case "anxiety":
      return "It makes total sense that your chest feels tight when your mind is trying to prepare for ten tomorrows at once. Thank you for being honest about it.";
    case "weary":
      return "Being this drained doesn't mean you are weak — it usually means you have been holding a lot together for a long time without pausing.";
    case "purpose":
      return "Feeling unsure of where your life is heading can be quietly exhausting, especially when everyone else seems so certain. You're not behind for asking that question.";
    case "lonely":
      return "Feeling unseen hurts in a way people rarely notice from the outside. I want you to know you were genuinely heard right here.";
    case "grief":
      return "I'm truly sorry you're carrying that weight right now. You don't have to rush past sorrow or put a tidy bow on something that still aches.";
    case "doubt":
      return "Honesty like that takes more courage than pretending everything is fine. Questions are completely welcome here.";
    case "renewal":
      return "Regret has a loud voice, and starting over feels vulnerable. Wanting a cleaner, truer path already says something deeply good about your heart.";
    case "gratitude":
      return "It's refreshing to pause and notice what is good instead of always rushing to the next task. A grateful heart stays wide awake to purpose.";
  }
}

export interface PathStep {
  number: string;
  title: string;
  detail: string;
}

export function buildPathSteps(
  chapter: BookChapter,
  background: BackgroundProfile,
  need: NeedOption
): PathStep[] {
  return [
    {
      number: "01",
      title: "Pause & lay it down",
      detail: need.stepAction
    },
    {
      number: "02",
      title: `Read Chapter ${chapter.roman}: ${chapter.openingTitle}`,
      detail: background.bookNote
    },
    {
      number: "03",
      title: "Meet Jesus personally",
      detail:
        "No force, no rigid ritual — simply talk to Him honestly right where you are. Even a quiet prayer like 'Jesus, if You are real, show me Yourself and Your peace' is a real beginning."
    }
  ];
}
