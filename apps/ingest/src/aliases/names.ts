/**
 * Stand-in names for senders nobody has named yet: an adjective and an animal or
 * food, such as "Sleepy Otter" or "Turbo Muffin".
 *
 * The name is picked at random. It is never worked out from the sender, because phone
 * numbers are few enough that anything derived from one could be reversed by trying
 * them all.
 */

const ADJECTIVES = [
  "Sleepy",
  "Turbo",
  "Fuzzy",
  "Jolly",
  "Sneaky",
  "Mighty",
  "Wobbly",
  "Zesty",
  "Breezy",
  "Dizzy",
  "Cosmic",
  "Bouncy",
  "Crafty",
  "Dapper",
  "Fancy",
  "Giddy",
  "Humble",
  "Jazzy",
  "Lucky",
  "Mellow",
  "Nifty",
  "Peppy",
  "Quirky",
  "Rowdy",
  "Salty",
  "Tidy",
  "Witty",
  "Zippy",
  "Brave",
  "Chilly",
  "Daring",
  "Eager",
  "Feisty",
  "Gentle",
  "Hasty",
  "Icy",
  "Kooky",
  "Loyal",
  "Nimble",
  "Plucky",
] as const;

const NOUNS = [
  "Otter",
  "Muffin",
  "Badger",
  "Waffle",
  "Penguin",
  "Noodle",
  "Walrus",
  "Pickle",
  "Gecko",
  "Biscuit",
  "Llama",
  "Dumpling",
  "Moose",
  "Pretzel",
  "Puffin",
  "Taco",
  "Wombat",
  "Bagel",
  "Narwhal",
  "Crumpet",
  "Ferret",
  "Donut",
  "Heron",
  "Pancake",
  "Lemur",
  "Nacho",
  "Marmot",
  "Turnip",
  "Osprey",
  "Cupcake",
  "Yak",
  "Radish",
  "Koala",
  "Burrito",
  "Beaver",
  "Scone",
  "Falcon",
  "Peanut",
  "Tapir",
  "Strudel",
] as const;

/** Picks a whole number from 0 up to, not including, `max`. */
export type RandomInt = (max: number) => number;

/** How many different names there are. */
export const NAME_COUNT = ADJECTIVES.length * NOUNS.length;

/** A random name. May repeat; the caller checks it is free. */
export function randomName(random: RandomInt): string {
  const adjective = ADJECTIVES[random(ADJECTIVES.length)] ?? ADJECTIVES[0];
  const noun = NOUNS[random(NOUNS.length)] ?? NOUNS[0];
  return `${adjective} ${noun}`;
}

/** The link-facing slug for a name: "Sleepy Otter" becomes `sleepy-otter`. */
export function slugOf(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Default avatar initials: one word gives one letter, two or more give two. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.slice(0, 2).map((word) => String.fromCodePoint(word.codePointAt(0) ?? 32));
  return letters.join("").toUpperCase();
}
