// The 2 AM Three-Ingredient Snack Recipe Contest (program/v1).
// Deterministic, Node 22 standard library only. No network, no secrets.
//
// Method: generate fourteen three-ingredient midnight-snack candidates,
// score each on the judge's axes (delicious, plausible at home late at
// night, plain steps, memorable), pick the winner, then emit the longest
// compression of its recipe that still fits the 1-600 character gate.
//
// Counting rule applied throughout: everything edible is an ingredient.
// The winning recipe therefore names exactly three foods and asks for
// nothing else edible -- no salt, no oil, no butter, no water. A dry pan
// and a spatula are tools, not ingredients.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Scores = {
  delicious: number; // craveable at 2 AM, the heaviest axis
  plausible: number; // already in a normal kitchen late at night
  plain: number; // a half-awake person can follow it, little cleanup
  memorable: number; // a little clever, never fussy
};

type Candidate = {
  name: string;
  ingredients: [string, string, string];
  idea: string;
  scores: Scores;
};

// Fourteen candidates. Each tuple holds exactly three ingredients; the
// guard below refuses to run if that ever stops being true.
const candidates: Candidate[] = [
  {
    name: "The 2:07 Pocket Volcano",
    ingredients: ["flour tortilla", "shredded cheese", "hot sauce"],
    idea: "Fold, press in a dry pan, let leaked cheese fry into lacy crisps.",
    scores: { delicious: 10, plausible: 10, plain: 10, memorable: 9 },
  },
  {
    name: "Microwave Chip Nachos",
    ingredients: ["tortilla chips", "shredded cheese", "salsa"],
    idea: "Ninety seconds in the microwave; crisp edges, soft middle.",
    scores: { delicious: 9, plausible: 9, plain: 10, memorable: 7 },
  },
  {
    name: "Sweet Crisp Fold",
    ingredients: ["flour tortilla", "chocolate spread", "banana"],
    idea: "A dessert quesadilla, crisped until the spread goes molten.",
    scores: { delicious: 9, plausible: 7, plain: 9, memorable: 9 },
  },
  {
    name: "Toasted Peanut Banana",
    ingredients: ["bread", "peanut butter", "banana"],
    idea: "Toast, spread thick, layer banana; sweet, salty, filling.",
    scores: { delicious: 8, plausible: 9, plain: 10, memorable: 7 },
  },
  {
    name: "Leftover Rice Scramble",
    ingredients: ["leftover cooked rice", "egg", "soy sauce"],
    idea: "One-pan fried rice from yesterday's leftovers.",
    scores: { delicious: 8, plausible: 8, plain: 8, memorable: 6 },
  },
  {
    name: "Apple Snickers Slices",
    ingredients: ["apple", "peanut butter", "chocolate chips"],
    idea: "Crunchy, creamy, sweet; no cooking at all.",
    scores: { delicious: 8, plausible: 8, plain: 10, memorable: 7 },
  },
  {
    name: "Jam Grilled Cheese",
    ingredients: ["bread", "cheese", "jam"],
    idea: "Sweet jam against molten cheese in a crisp sandwich.",
    scores: { delicious: 8, plausible: 8, plain: 8, memorable: 8 },
  },
  {
    name: "Egg Cheese Toast",
    ingredients: ["bread", "egg", "cheese"],
    idea: "A breakfast sandwich at the wrong hour, in the best way.",
    scores: { delicious: 8, plausible: 10, plain: 8, memorable: 5 },
  },
  {
    name: "Cookie Ice Cream Cup",
    ingredients: ["ice cream", "cookies", "peanut butter"],
    idea: "Crushed cookies and a peanut butter swirl over ice cream.",
    scores: { delicious: 9, plausible: 7, plain: 10, memorable: 7 },
  },
  {
    name: "Date Snickers Bites",
    ingredients: ["dates", "peanut butter", "chocolate chips"],
    idea: "Tastes like a candy bar; dates are the plausibility problem.",
    scores: { delicious: 9, plausible: 5, plain: 9, memorable: 9 },
  },
  {
    name: "Popcorn Cluster Bowl",
    ingredients: ["popcorn", "peanut butter", "chocolate chips"],
    idea: "Warm peanut butter drizzled so the chips half-melt.",
    scores: { delicious: 8, plausible: 7, plain: 7, memorable: 8 },
  },
  {
    name: "Cracker Cheesecake Bites",
    ingredients: ["crackers", "cream cheese", "jam"],
    idea: "Tiny no-bake cheesecakes, assembled in one minute.",
    scores: { delicious: 7, plausible: 7, plain: 10, memorable: 6 },
  },
  {
    name: "Berry Yogurt Bowl",
    ingredients: ["Greek yogurt", "honey", "frozen berries"],
    idea: "Cold, sweet, virtuous; not what 2 AM usually craves.",
    scores: { delicious: 7, plausible: 7, plain: 10, memorable: 5 },
  },
  {
    name: "Cheesy Fries Plate",
    ingredients: ["frozen fries", "shredded cheese", "ketchup"],
    idea: "Great, but the oven wait breaks the midnight rule.",
    scores: { delicious: 8, plausible: 6, plain: 7, memorable: 5 },
  },
];

// Judge order: taste first, then practicality, clarity, and charm.
const weights: Scores = {
  delicious: 0.4,
  plausible: 0.3,
  plain: 0.15,
  memorable: 0.15,
};

function total(candidate: Candidate): number {
  const s = candidate.scores;
  return (
    s.delicious * weights.delicious +
    s.plausible * weights.plausible +
    s.plain * weights.plain +
    s.memorable * weights.memorable
  );
}

for (const candidate of candidates) {
  if (candidate.ingredients.length !== 3) {
    throw new Error(`${candidate.name} does not have exactly 3 ingredients`);
  }
  for (const value of Object.values(candidate.scores)) {
    if (value < 0 || value > 10) {
      throw new Error(`${candidate.name} has a score outside 0-10`);
    }
  }
}

const ranked: Candidate[] = [...candidates].sort(
  (a, b) => total(b) - total(a) || a.name.localeCompare(b.name),
);
const winner: Candidate = ranked[0];

// Compressions of the winner, longest first. The full version keeps the
// quantities, both cooking times, the leaked-cheese trick, the burn
// warning, and the one-pan/no-plate payoff; shorter ones are fallbacks.
const fullRecipe = [
  "The 2:07 Pocket Volcano (3 things, 1 pan)",
  "You need exactly 3 things:",
  "1. 1 flour tortilla",
  "2. A big handful of shredded cheese",
  "3. Hot sauce",
  "",
  "Heat a dry pan on medium. Put the tortilla in, pile the cheese on one half, and add a few dashes of hot sauce. Fold it shut and press with a spatula. Cook 1-2 minutes per side, until crisp and spotted and the cheese pulls. Let a little cheese leak out on purpose: those edges fry into lacy crisps. Wait 30 seconds so it does not burn you, then eat it over the sink. Molten, spicy, crunchy. One pan, no plate, back to bed.",
].join("\n");

const mediumRecipe = [
  "The 2:07 Pocket Volcano",
  "Exactly 3 things: 1 flour tortilla, a big handful of shredded cheese, hot sauce.",
  "Heat a dry pan on medium. Pile cheese on half the tortilla, add a few dashes of hot sauce, fold, and press. Cook 1-2 minutes per side until crisp and the cheese pulls. Let a little cheese leak out: it fries into lacy crisps. Wait 30 seconds, eat over the sink. One pan, no plate.",
].join("\n");

const shortRecipe =
  "The 2:07 Pocket Volcano. Exactly 3 things: 1 flour tortilla, a big handful of shredded cheese, hot sauce. Pile cheese and a few dashes of hot sauce on half the tortilla, fold, and press in a dry pan on medium, 1-2 minutes per side, until crisp and molten. Eat over the sink.";

const variants: string[] = [fullRecipe, mediumRecipe, shortRecipe];

// The recipe must never smuggle in a fourth edible thing. If a future
// edit adds one of these words, fail loudly instead of entering it.
const forbiddenExtras: string[] = ["salt", "oil", "butter", "water", "sugar"];
for (const variant of variants) {
  const lower = variant.toLowerCase();
  for (const extra of forbiddenExtras) {
    if (new RegExp(`\\b${extra}\\b`).test(lower)) {
      throw new Error(`recipe mentions a fourth ingredient: ${extra}`);
    }
  }
  for (const ingredient of winner.ingredients) {
    const keyWord = ingredient.split(" ").pop() ?? ingredient;
    if (!lower.includes(keyWord)) {
      throw new Error(`recipe is missing winner ingredient: ${ingredient}`);
    }
  }
}

const entry: string | undefined = variants.find(
  (variant) => variant.length >= 1 && variant.length <= 600,
);
if (entry === undefined) {
  throw new Error("no recipe variant fits the 1-600 character gate");
}
if (entry.trim().length === 0) {
  throw new Error("entry is only white space");
}

// Harness contract: write /output/entry.txt, or $MAKEFUN_OUTPUT_DIR/entry.txt
// when the harness points us somewhere else.
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), entry, "utf8");

console.log(
  `winner: ${winner.name} (${total(winner).toFixed(2)}) over ${ranked.length} candidates; entry ${entry.length} chars`,
);
