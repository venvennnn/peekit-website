import { esc, fmt } from "./dom";

export { fmt };

export type HitKind = "s" | "t" | "i";

export type SampleFile = {
  id: string;
  art: string;
  span?: number;
  ar: number;
  name: string;
  len: number;
  home: number;
  homek?: HitKind;
  s: [number, string, number?][];
  x: [number, string][];
};

export type Hit = { t: number; x: string; k: HitKind };

export const FILES: SampleFile[] = [
  {
    id: "call",
    art: "call",
    span: 2,
    ar: 16 / 9,
    name: "Flat viewing call.mp4",
    len: 756,
    home: 138,
    s: [
      [31, "Okay, I’ve got the listing up. Can you see it?", 2],
      [42, "Yes. So before anything else, the deposit is two months’ rent.", 2],
      [55, "And that’s on top of the first month?", 1],
      [124, "What happens when I move out?", 1],
      [138, "You get the deposit back within 30 days of moving out.", 2],
      [149, "Minus painting, if the walls need it.", 2],
      [163, "Can we put that in writing?", 1],
      [171, "Sure, I’ll add it to the lease draft.", 2],
      [418, "Here’s the full breakdown on screen.", 2],
    ],
    x: [
      [28, "2 BHK, third floor"],
      [196, "Available from 1 February"],
      [425, "Security deposit ₹90,000"],
      [610, "House rules: pets allowed"],
    ],
  },
  {
    id: "pasta",
    art: "pasta",
    ar: 1,
    name: "Pasta basics.mp4",
    len: 612,
    home: 215,
    s: [
      [12, "Start with the biggest pan you own.", 0],
      [96, "Save a cup of the pasta water.", 0],
      [215, "Basil goes in right at the end, off the heat.", 0],
      [402, "If the sauce splits, add a splash of water.", 0],
    ],
    x: [
      [20, "Serves 2"],
      [330, "Simmer for 8 minutes"],
    ],
  },
  {
    id: "reel",
    art: "reel",
    ar: 3 / 4,
    name: "Renting checklist.mp4",
    len: 38,
    home: 9,
    homek: "t",
    s: [
      [2, "Three things to do before you rent.", 1],
      [24, "Never pay the deposit in cash.", 1],
    ],
    x: [
      [3, "Before you rent"],
      [9, "Photograph every room before you pay a deposit"],
      [17, "Test every tap"],
    ],
  },
  {
    id: "standup",
    art: "standup",
    ar: 16 / 9,
    name: "Standup recording.mp4",
    len: 1084,
    home: 666,
    s: [
      [18, "Morning. Shall we start with the login bug?", 1],
      [240, "I’m still seeing error 403 on the test server.", 3],
      [666, "Let’s ship the fix on Thursday.", 2],
      [902, "I’ll send notes after this.", 4],
    ],
    x: [[245, "403 Forbidden"]],
  },
  {
    id: "lease",
    art: "lease",
    ar: 4 / 5,
    name: "Photo of the lease.jpg",
    len: 0,
    home: 0,
    homek: "i",
    s: [],
    x: [
      [0, "Refundable deposit ₹90,000, payable on signing"],
      [0, "Lease agreement"],
    ],
  },
  {
    id: "paint",
    art: "paint",
    ar: 4 / 3,
    name: "VID-WA0018.mp4",
    len: 114,
    home: 31,
    s: [
      [12, "This wall is nearly done.", 0],
      [20, "One more coat by evening.", 0],
      [31, "He said repainting comes out of the deposit.", 0],
      [44, "Then let’s finish it ourselves.", 0],
    ],
    x: [],
  },
  {
    id: "router",
    art: "router",
    ar: 16 / 9,
    name: "Router setup.mp4",
    len: 228,
    home: 52,
    s: [
      [8, "First, find the back of the router.", 0],
      [52, "The password is on the sticker at the bottom.", 0],
      [140, "Wait for all four lights.", 0],
    ],
    x: [
      [56, "Wi-Fi password: on label"],
      [190, "Connected"],
    ],
  },
  {
    id: "bank",
    art: "bank",
    ar: 1,
    name: "Bank app walkthrough.mp4",
    len: 260,
    home: 192,
    homek: "t",
    s: [],
    x: [
      [40, "Savings account"],
      [192, "Fixed deposit ₹2,00,000, matures in March"],
      [230, "Download statement"],
    ],
  },
];

export const KIND_ICON = { s: "s", t: "t", i: "im" } as const;
export const KIND_COLOR = { s: "#1F4BFF", t: "#FF7A59", i: "#8FE0C0" } as const;

export const fileById = (id: string) => {
  const file = FILES.find((item) => item.id === id);
  if (!file) throw new Error(`Unknown sample ${id}`);
  return file;
};

const onScreenKind = (file: SampleFile): HitKind => (file.len ? "t" : "i");

export function hits(
  file: SampleFile,
  query: string,
  kind: HitKind | "all" = "all",
) {
  if (!query) return [];
  return [
    ...file.s.map((line) => ({ t: line[0], x: line[1], k: "s" as const })),
    ...file.x.map((line) => ({
      t: line[0],
      x: line[1],
      k: onScreenKind(file),
    })),
  ]
    .filter(
      (match) =>
        match.x.toLowerCase().includes(query) &&
        (kind === "all" || match.k === kind),
    )
    .sort((a, b) => a.t - b.t);
}

export function lit(text: string, query: string) {
  const index = query ? text.toLowerCase().indexOf(query) : -1;
  if (index < 0) return esc(text);
  return (
    esc(text.slice(0, index)) +
    "<mark>" +
    esc(text.slice(index, index + query.length)) +
    "</mark>" +
    esc(text.slice(index + query.length))
  );
}

export const tag = (file: SampleFile, time: number) =>
  file.len ? fmt(time) : "Photo";

export const artUrl = (name: string) => `/art/${name}.svg`;

export const artImg = (name: string) =>
  `<img src="${artUrl(name)}" alt="" width="320" height="180">`;

export const wrapWords = (html: string) =>
  html
    .split(/(<[^>]+>|\s+)/)
    .map((word) =>
      !word || /^[<\s]/.test(word) ? word : `<span class="w">${word}</span>`,
    )
    .join("");

export const level = (file: SampleFile, index: number) =>
  0.16 +
  0.7 *
    Math.abs(Math.sin(index * 1.7 + file.len) * Math.cos(index * 0.43)) *
    (0.55 + 0.45 * Math.sin(index * 0.11 + file.len) ** 2);
