// The one list of apps. The app cards, the hero counts and the page
// description all read from it, so changing a status here (for example
// Anonyme from "live" to "beta") updates every count at once.
import { CYAN, IRIS, LIME, PINK, SUN } from "./constants";

export type Status = "live" | "beta" | "pre-alpha";

export type App = {
  name: string;
  sub: string;
  blurb: string;
  color: string;
  num: string;
  bullets: string[];
  status: Status;
};

export const APPS: App[] = [
  {
    name: "Anonyme",
    sub: "big-tech anonymizer",
    // Was "confuse the algorithm. feed google, meta & co. just enough noise
    // that their dossier on you goes fuzzy." with bullets "algorithm confuser",
    // "runs on a schedule", "keeps a receipt": privacy/efficacy claims with no
    // proof on the site. OWNER: restore once you can show what it does.
    blurb:
      "a privacy tool for people who are tired of big tech building a file on them. ask us what it does today.",
    color: PINK,
    num: "01",
    bullets: ["privacy tool", "ask us for details"],
    status: "live",
  },
  {
    name: "The Button Game",
    sub: "prompt-injection bootcamp",
    blurb:
      "a game that teaches your team how NOT to get tricked by sneaky prompts. it's more fun than it sounds.",
    color: IRIS,
    num: "02",
    // Was "100+ puzzles", "multiplayer mode", "real certs": not shown
    // anywhere yet. OWNER: restore any of them once there is proof.
    bullets: ["spot sneaky prompts", "learn by playing"],
    status: "beta",
  },
  {
    name: "Stockit",
    sub: "inventory hero · coming soon",
    blurb:
      "an AI that WILL reorder at 3am, negotiate with suppliers, and still make you look smart in standup. we're building it. get on the list.",
    color: SUN,
    num: "03",
    bullets: ["auto-reorder", "supplier chat", "nightly brief"],
    status: "pre-alpha",
  },
  {
    name: "Mineme",
    sub: "your data, your call · coming soon",
    // Was "pick exactly what you'll expose for AI training — and get paid for
    // it. your data, your call, your cut." with bullets "granular consent",
    // "pay-per-expose", "walk away anytime": features of an app that is not
    // built yet, written as if they exist. OWNER: restore once it is real.
    blurb:
      "the idea: you choose what you'd share for AI training, and you get a cut if you do. not built yet. ask us about it.",
    color: LIME,
    num: "04",
    bullets: ["choose what you share", "a cut for your data", "not built yet"],
    status: "pre-alpha",
  },
  {
    name: "Tiny Limp",
    sub: "linux productivity for everyone · coming soon",
    blurb:
      "democratizing linux productivity apps for the masses. the power of penguin, finally without the PhD.",
    color: CYAN,
    num: "05",
    bullets: ["zero-config", "works for grandma", "still actually linux"],
    status: "pre-alpha",
  },
];

export const COUNTS = {
  live: APPS.filter((a) => a.status === "live").length,
  beta: APPS.filter((a) => a.status === "beta").length,
  soon: APPS.filter((a) => a.status === "pre-alpha").length,
};

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
export const countWord = (n: number) => WORDS[n] ?? String(n);
