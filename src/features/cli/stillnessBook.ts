export type SituationId =
  | "anxiety"
  | "weary"
  | "purpose"
  | "lonely"
  | "grief"
  | "doubt"
  | "renewal"
  | "gratitude";

export interface BookVerse {
  text: string;
  reference: string;
  reflection: string;
}

export interface BookChapter {
  id: SituationId;
  roman: string;
  label: string;
  shortPrompt: string;
  accent: string;
  openingTitle: string;
  openingNote: string;
  prayer: string;
  purposeCall: string;
  purposeVerse: {
    text: string;
    reference: string;
  };
  keywords: string[];
  verses: BookVerse[];
}

export const STILLNESS_CHAPTERS: BookChapter[] = [
  {
    id: "anxiety",
    roman: "I",
    label: "Anxious or overwhelmed",
    shortPrompt: "Racing thoughts, pressure, or fear of tomorrow",
    accent: "text-green-bright",
    openingTitle: "When Tomorrow Feels Too Loud",
    openingNote:
      "You were never built to carry the whole future on your shoulders at once. Your Creator sees every detail you are worried about, and He invites you to trade constant tension for His steady peace.",
    prayer:
      "Lord, my mind is crowded and I feel stretched thin. I place what I cannot control into Your hands. Guard my heart with Your peace today, and help me take just the next faithful step.",
    purposeCall:
      "You are free to build, love, and serve today without fear owning tomorrow.",
    purposeVerse: {
      text: "For God gave us a spirit not of fear but of power and love and self-control.",
      reference: "2 Timothy 1:7"
    },
    keywords: [
      "anxious",
      "anxiety",
      "worry",
      "worried",
      "stress",
      "stressed",
      "overwhelmed",
      "panic",
      "afraid",
      "fear",
      "scared",
      "nervous",
      "pressure",
      "future",
      "overthink",
      "overthinking"
    ],
    verses: [
      {
        text: "Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God. And the peace of God, which surpasses all understanding, will guard your hearts and your minds in Christ Jesus.",
        reference: "Philippians 4:6–7",
        reflection:
          "Peace doesn't wait until every problem disappears — it stands guard while you bring each worry honestly to God."
      },
      {
        text: "Casting all your anxieties on him, because he cares for you.",
        reference: "1 Peter 5:7",
        reflection:
          "Notice the word 'all.' Nothing is too small or too messy to hand over to the One who cares for you personally."
      },
      {
        text: "Fear not, for I am with you; be not dismayed, for I am your God; I will strengthen you, I will help you, I will uphold you with my righteous right hand.",
        reference: "Isaiah 41:10",
        reflection:
          "The strength to walk through today does not have to come from running on empty — God promises to hold you up."
      },
      {
        text: "Therefore do not be anxious about tomorrow, for tomorrow will be anxious for itself. Sufficient for the day is its own trouble.",
        reference: "Matthew 6:34",
        reflection:
          "Your purpose right now lives inside today. Meet this day with grace, and let tomorrow rest in God's hands."
      }
    ]
  },
  {
    id: "weary",
    roman: "II",
    label: "Tired or burned out",
    shortPrompt: "Running low on energy, carrying too much",
    accent: "text-green",
    openingTitle: "Permission to Rest",
    openingNote:
      "Even machines overheat when they never pause. Being exhausted does not mean you are failing — it means you are human. Jesus does not stand over you with a heavier load; He offers real rest for your soul.",
    prayer:
      "Jesus, I am tired deeper than sleep alone can fix. Lift the weight I keep trying to prove myself with. Renew my strength, teach me Your gentle pace, and restore joy to my work.",
    purposeCall:
      "You are not what you produce — you are a beloved child, created to work from rest rather than exhaustion.",
    purposeVerse: {
      text: "He gives power to the faint, and to him who has no might he increases strength.",
      reference: "Isaiah 40:29"
    },
    keywords: [
      "tired",
      "exhausted",
      "burnout",
      "burned",
      "burnt",
      "weary",
      "drained",
      "sleepy",
      "fatigue",
      "heavy",
      "rest",
      "work",
      "overworked",
      "weak",
      "done"
    ],
    verses: [
      {
        text: "Come to me, all who labor and are heavy laden, and I will give you rest. Take my yoke upon you, and learn from me, for I am gentle and lowly in heart, and you will find rest for your souls. For my yoke is easy, and my burden is light.",
        reference: "Matthew 11:28–30",
        reflection:
          "Jesus invites the worn out to come as they are — not after they pull themselves together."
      },
      {
        text: "But they who wait for the Lord shall renew their strength; they shall mount up with wings like eagles; they shall run and not be weary; they shall walk and not faint.",
        reference: "Isaiah 40:31",
        reflection:
          "Waiting on God is not wasted time. It is where quiet strength is rebuilt from the inside out."
      },
      {
        text: "He makes me lie down in green pastures. He leads me beside still waters. He restores my soul.",
        reference: "Psalm 23:2–3",
        reflection:
          "The Good Shepherd knows when you need quiet water more than another milestone."
      },
      {
        text: "And let us not grow weary of doing good, for in due season we will reap, if we do not give up.",
        reference: "Galatians 6:9",
        reflection:
          "Small faithful steps matter even when you cannot yet see the harvest they are growing toward."
      }
    ]
  },
  {
    id: "purpose",
    roman: "III",
    label: "Lost or searching for purpose",
    shortPrompt: "Unsure of direction, wondering why you are here",
    accent: "text-green-bright",
    openingTitle: "Designed on Purpose",
    openingNote:
      "You are not an accident passing through a random timeline. The God who shaped the galaxies crafted your mind, story, and gifts intentionally — and He still leads those who ask Him for the path ahead.",
    prayer:
      "Creator, I feel unsure of where I am heading. Quiet the noise of comparison, and show me the good work You prepared for me to walk in. I trust You with my steps, even when I can only see one ahead.",
    purposeCall:
      "Your deepest meaning isn't invented by chasing approval — it is discovered in knowing the One who made you.",
    purposeVerse: {
      text: "The thief comes only to steal and kill and destroy. I came that they may have life and have it abundantly.",
      reference: "John 10:10"
    },
    keywords: [
      "lost",
      "purpose",
      "meaning",
      "direction",
      "confused",
      "stuck",
      "career",
      "unsure",
      "why",
      "empty",
      "calling",
      "path",
      "plan",
      "drift",
      "drifting",
      "pointless",
      "future"
    ],
    verses: [
      {
        text: "For I know the plans I have for you, declares the Lord, plans for welfare and not for evil, to give you a future and a hope.",
        reference: "Jeremiah 29:11",
        reflection:
          "Even in uncertain seasons, God's intentions toward His people are steady, thoughtful, and filled with hope."
      },
      {
        text: "For we are his workmanship, created in Christ Jesus for good works, which God prepared beforehand, that we should walk in them.",
        reference: "Ephesians 2:10",
        reflection:
          "The Greek word for 'workmanship' is poiēma — a poem, a crafted masterpiece. Your life carries intentional design."
      },
      {
        text: "Trust in the Lord with all your heart, and do not lean on your own understanding. In all your ways acknowledge him, and he will make straight your paths.",
        reference: "Proverbs 3:5–6",
        reflection:
          "Clarity rarely arrives all at once on a map; it unfolds step by step as you walk closely with Him."
      },
      {
        text: "I praise you, for I am fearfully and wonderfully made. Wonderful are your works; my soul knows it very well.",
        reference: "Psalm 139:14",
        reflection:
          "Before anyone measured your resume or achievements, your Maker already declared you wonderfully made."
      }
    ]
  },
  {
    id: "lonely",
    roman: "IV",
    label: "Lonely or misunderstood",
    shortPrompt: "Feeling unseen, isolated, or far from others",
    accent: "text-green",
    openingTitle: "Fully Seen, Never Alone",
    openingNote:
      "You can stand in a crowded room or scroll through endless feeds and still feel completely alone. The Creator does not look past you — He knows your unspoken thoughts, stays near, and invites you into true belonging.",
    prayer:
      "Lord, it feels quiet and lonely right now. Remind me that I am fully known and never abandoned by You. Bring honest, caring people into my life, and help me feel Your presence beside me.",
    purposeCall:
      "Because God stays near to you, your presence can become a refuge for someone else who feels unseen.",
    purposeVerse: {
      text: "The Lord is near to all who call on him, to all who call on him in truth.",
      reference: "Psalm 145:18"
    },
    keywords: [
      "lonely",
      "alone",
      "isolated",
      "unseen",
      "ignored",
      "misunderstood",
      "friends",
      "nobody",
      "no one",
      "empty",
      "left out",
      "rejected",
      "distance"
    ],
    verses: [
      {
        text: "It is the Lord who goes before you. He will be with you; he will not leave you or forsake you. Do not fear or be dismayed.",
        reference: "Deuteronomy 31:8",
        reflection:
          "People sometimes miss us or walk away, yet God promises to stay right where He leads you."
      },
      {
        text: "God settles the solitary in a home; he leads out the prisoners to prosperity.",
        reference: "Psalm 68:6",
        reflection:
          "God cares deeply about belonging — He brings lonely hearts into family and purpose."
      },
      {
        text: "O Lord, you have searched me and known me! You know when I sit down and when I rise up; you discern my thoughts from afar.",
        reference: "Psalm 139:1–2",
        reflection:
          "Being completely known by someone who still loves you completely is the deepest remedy for isolation."
      },
      {
        text: "And behold, I am with you always, to the end of the age.",
        reference: "Matthew 28:20",
        reflection:
          "Those were among Jesus' final promises before ascending — not a temporary visit, but a constant presence."
      }
    ]
  },
  {
    id: "grief",
    roman: "V",
    label: "Hurting or grieving",
    shortPrompt: "Heartbreak, loss, disappointment, or deep sorrow",
    accent: "text-warning",
    openingTitle: "Held in the Broken Places",
    openingNote:
      "You don't have to pretend it doesn't hurt or rush past sorrow. Even Jesus wept beside a friend's grave. In grief, God does not stay far away — He pulls closest to the brokenhearted.",
    prayer:
      "Father, my heart aches and words feel small. Stay close in this sorrow, hold every tear I cannot hide, and gently mend what feels shattered. Keep my hope anchored in Your promise that darkness does not win.",
    purposeCall:
      "Your pain is not the end of your story — God promises a day when every tear is wiped away.",
    purposeVerse: {
      text: "The light shines in the darkness, and the darkness has not overcome it.",
      reference: "John 1:5"
    },
    keywords: [
      "grief",
      "grieving",
      "hurt",
      "hurting",
      "heartbreak",
      "heartbroken",
      "loss",
      "lost someone",
      "sad",
      "depressed",
      "sorrow",
      "pain",
      "crying",
      "cry",
      "breakup",
      "died",
      "death",
      "broken"
    ],
    verses: [
      {
        text: "The Lord is near to the brokenhearted and saves the crushed in spirit.",
        reference: "Psalm 34:18",
        reflection:
          "When your heart feels crushed, God moves closer — not farther away."
      },
      {
        text: "He heals the brokenhearted and binds up their wounds.",
        reference: "Psalm 147:3",
        reflection:
          "The God who counts and names every star also pauses to tenderly dress human wounds."
      },
      {
        text: "He will wipe away every tear from their eyes, and death shall be no more, neither shall there be mourning, nor crying, nor pain anymore, for the former things have passed away.",
        reference: "Revelation 21:4",
        reflection:
          "Sorrow has an expiration date in God's kingdom. Healing and restoration have the final word."
      },
      {
        text: "In the world you will have tribulation. But take heart; I have overcome the world.",
        reference: "John 16:33",
        reflection:
          "Jesus never hid the reality of pain, yet He spoke from the victory side of it."
      }
    ]
  },
  {
    id: "doubt",
    roman: "VI",
    label: "Doubting or feeling distant",
    shortPrompt: "Hard questions, fragile faith, or feeling far away",
    accent: "text-green-bright",
    openingTitle: "Questions Are Welcome Here",
    openingNote:
      "Honest questions do not scare God away. In the Gospels, Jesus met doubters with patience and grace — inviting them to look closer. You never have to clean yourself up before coming back to Him.",
    prayer:
      "God, if I am honest, I have questions and sometimes You feel distant. Thank You that I don't have to fake certainty to approach You. Meet me in my doubt and show me who You really are.",
    purposeCall:
      "Truth isn't fragile — seek it honestly, and you will find a love stronger than your doubts.",
    purposeVerse: {
      text: "You will seek me and find me, when you seek me with all your heart.",
      reference: "Jeremiah 29:13"
    },
    keywords: [
      "doubt",
      "doubting",
      "faith",
      "distant",
      "far",
      "question",
      "questions",
      "skeptical",
      "believe",
      "unbelief",
      "god",
      "religion",
      "unworthy",
      "ashamed"
    ],
    verses: [
      {
        text: "But God shows his love for us in that while we were still sinners, Christ died for us.",
        reference: "Romans 5:8",
        reflection:
          "God did not wait for us to reach perfection before loving us — His love moved first."
      },
      {
        text: "I believe; help my unbelief!",
        reference: "Mark 9:24",
        reflection:
          "A desperate, honest father prayed these four words — and Jesus honored that tiny spark of honesty."
      },
      {
        text: "For I am sure that neither death nor life, nor angels nor rulers, nor things present nor things to come, nor powers, nor height nor depth, nor anything else in all creation, will be able to separate us from the love of God in Christ Jesus our Lord.",
        reference: "Romans 8:38–39",
        reflection:
          "Nothing on your worst day can break the hold of God's love in Christ."
      },
      {
        text: "Draw near to God, and he will draw near to you.",
        reference: "James 4:8",
        reflection:
          "Even one quiet step toward Him is met by a Father already running the rest of the way."
      }
    ]
  },
  {
    id: "renewal",
    roman: "VII",
    label: "Regret or starting over",
    shortPrompt: "Wanting forgiveness, freedom, and a fresh page",
    accent: "text-green",
    openingTitle: "A Clean New Chapter",
    openingNote:
      "Past mistakes feel like permanent commits in history — impossible to undo. Yet the heart of the Gospel is real grace: through Jesus, guilt is wiped clean and you are given a genuinely new beginning.",
    prayer:
      "Lord, I bring You the mistakes and habits I regret. Forgive me and wash me clean. Give me courage to start fresh today, walking in freedom instead of shame.",
    purposeCall:
      "Your past does not write your future — grace turns yesterday's failure into tomorrow's testimony.",
    purposeVerse: {
      text: "For by grace you have been saved through faith. And this is not your own doing; it is the gift of God.",
      reference: "Ephesians 2:8"
    },
    keywords: [
      "regret",
      "guilt",
      "guilty",
      "shame",
      "mistake",
      "mistakes",
      "sin",
      "forgive",
      "forgiveness",
      "restart",
      "fresh",
      "start over",
      "fail",
      "failed",
      "failure",
      "tempted",
      "habit"
    ],
    verses: [
      {
        text: "Therefore, if anyone is in Christ, he is a new creation. The old has passed away; behold, the new has come.",
        reference: "2 Corinthians 5:17",
        reflection:
          "God doesn't merely patch up your old record — in Christ, He writes a brand-new life."
      },
      {
        text: "If we confess our sins, he is faithful and just to forgive us our sins and to cleanse us from all unrighteousness.",
        reference: "1 John 1:9",
        reflection:
          "Honesty opens the door to complete forgiveness — not probation, not partial mercy."
      },
      {
        text: "The steadfast love of the Lord never ceases; his mercies never come to an end; they are new every morning; great is your faithfulness.",
        reference: "Lamentations 3:22–23",
        reflection:
          "Every sunrise is fresh mercy, ready for you before you even open your eyes."
      },
      {
        text: "As far as the east is from the west, so far does he remove our transgressions from us.",
        reference: "Psalm 103:12",
        reflection:
          "North meets south eventually, yet east and west never meet. That is how far forgiven guilt is removed."
      }
    ]
  },
  {
    id: "gratitude",
    roman: "VIII",
    label: "Grateful & wanting to grow",
    shortPrompt: "Seeking wisdom, joy, and deeper faithfulness",
    accent: "text-green-bright",
    openingTitle: "Building With Purpose",
    openingNote:
      "Gratitude turns ordinary work into worship. Whether you write code, play music, care for family, or encourage a friend, everything done with love and humility matters to the Creator.",
    prayer:
      "Lord, thank You for every gift, breath, and chance to create. Keep my heart humble and grateful, and help my life reflect Your kindness, justice, and light wherever You place me.",
    purposeCall:
      "Live simply, love generously, and do your everyday craft for the glory of the One who gave it.",
    purposeVerse: {
      text: "Let your light shine before others, so that they may see your good works and give glory to your Father who is in heaven.",
      reference: "Matthew 5:16"
    },
    keywords: [
      "grateful",
      "gratitude",
      "thankful",
      "happy",
      "joy",
      "good",
      "great",
      "grow",
      "growing",
      "wisdom",
      "blessed",
      "peace",
      "purposeful",
      "create"
    ],
    verses: [
      {
        text: "And whatever you do, in word or deed, do everything in the name of the Lord Jesus, giving thanks to God the Father through him.",
        reference: "Colossians 3:17",
        reflection:
          "Every line of code, conversation, and small act of care carries weight when offered with gratitude."
      },
      {
        text: "Rejoice always, pray without ceasing, give thanks in all circumstances; for this is the will of God in Christ Jesus for you.",
        reference: "1 Thessalonians 5:16–18",
        reflection:
          "Staying grateful keeps your heart awake to the quiet faithfulness woven through every day."
      },
      {
        text: "He has told you, O man, what is good; and what does the Lord require of you but to do justice, and to love kindness, and to walk humbly with your God?",
        reference: "Micah 6:8",
        reflection:
          "A purposeful life is refreshingly clear: stay fair, love kindly, and walk humbly with God."
      },
      {
        text: "I am the vine; you are the branches. Whoever abides in me and I in him, he it is that bears much fruit, for apart from me you can do nothing.",
        reference: "John 15:5",
        reflection:
          "Lasting fruit grows naturally from staying rooted in Jesus — not from frantic striving."
      }
    ]
  }
];

export function matchSituation(input: string): BookChapter {
  const normalized = input.trim().toLowerCase();
  if (!normalized) {
    return STILLNESS_CHAPTERS.find((c) => c.id === "purpose") ?? STILLNESS_CHAPTERS[0];
  }

  let bestChapter = STILLNESS_CHAPTERS.find((c) => c.id === "purpose") ?? STILLNESS_CHAPTERS[0];
  let bestScore = 0;

  for (const chapter of STILLNESS_CHAPTERS) {
    let score = 0;
    for (const kw of chapter.keywords) {
      if (normalized.includes(kw)) {
        score += kw.includes(" ") ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestChapter = chapter;
    }
  }

  return bestChapter;
}

export function findChapterById(id: SituationId): BookChapter {
  return STILLNESS_CHAPTERS.find((c) => c.id === id) ?? STILLNESS_CHAPTERS[0];
}
