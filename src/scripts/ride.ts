import { attachCharacter } from "./character";
import { $, calm, clamp, fmt, ico, lerp } from "./dom";
import { anim, readPhoto, SOFT } from "./motion";
import { artImg, fileById, hits, lit } from "./samples";
import { Spring } from "./spring";
import { bar, fit } from "./wave";

const STOPS: [number, number][] = [
  [0, 0],
  [0.1, 0],
  [0.2, 42],
  [0.33, 42],
  [0.45, 138],
  [0.57, 138],
  [0.72, 425],
  [1, 425],
];
const LINES = [
  {
    t: -1,
    k: "n",
    h: "While your device charges, Peekit listens to every video.",
    x: "Keep scrolling",
  },
  { t: 42, k: "s" },
  { t: 138, k: "s" },
  { t: 425, k: "t" },
  { t: 0, k: "i" },
] as const;

export function bindRide() {
  const ride = $("#ride");
  const riderHost = $("#rider");
  const tape = $("#tape canvas") as HTMLCanvasElement | null;
  const lyrics = $("#lyr");
  if (!ride || !riderHost || !tape || !lyrics) {
    return { scrub() {}, ridew() {} };
  }
  const rideEl = ride;
  const tapeEl = tape;
  const lyricsEl = lyrics;
  const call = fileById("call");
  const rider = attachCharacter(riderHost);
  const reduced = calm.matches;
  let art = "";
  let stop = -2;
  let time = 0;

  const progress = () => {
    const rect = rideEl.getBoundingClientRect();
    return clamp(-rect.top / Math.max(1, rect.height - innerHeight), 0, 1);
  };

  const ridew = () => {
    const next = stop === 4 ? "lease" : time >= 300 ? "costs" : "call";
    const screen = $("#screen .v");
    if (next !== art && screen) {
      const previous = art;
      art = next;
      screen.innerHTML = artImg(next);
      if (next === "lease") {
        anim(
          screen.firstChild as Element,
          [
            { transform: "translateY(100%) rotate(6deg)" },
            { transform: "none" },
          ],
          { duration: 560 },
        );
        const image = screen.firstChild as HTMLElement;
        readPhoto(screen, image, "50% 45%", 1.35);
      } else if (previous === "lease") {
        anim(
          screen.firstChild as Element,
          [{ transform: "translateY(-100%)" }, { transform: "none" }],
          { duration: 480, easing: SOFT },
        );
      }
    }
    const p = progress();
    if (screen) {
      screen.style.clipPath = reduced
        ? "none"
        : `inset(0 ${(1 - clamp((p + 0.02) / 0.12, 0, 1)) * 100}% 0 0)`;
    }
    const [context, width, height] = fit(tapeEl);
    const mid = height * 0.66;
    const gap = 11;
    const pps = width < 820 ? 5.2 : 7;
    const x0 = width / 2 - time * pps;
    const matches = hits(call, "deposit");
    const waveHeight = height * 0.56;
    for (
      let index = Math.max(0, Math.floor(-x0 / gap));
      index < (call.len * pps) / gap;
      index++
    ) {
      const x = x0 + index * gap;
      if (x > width + 10) break;
      const near = Math.exp(-(((x - width / 2) / 70) ** 2));
      const level =
        0.16 +
        0.7 *
          Math.abs(Math.sin(index * 1.7 + call.len) * Math.cos(index * 0.43)) *
          (0.55 + 0.45 * Math.sin(index * 0.11 + call.len) ** 2);
      bar(
        context,
        x,
        mid,
        Math.max(6, Math.min(1, level * 0.72 + near * 0.35) * waveHeight),
        5.5,
        x < width / 2 ? "#fff" : "#3A4D92",
      );
    }
    for (const match of matches) {
      const x = x0 + match.t * pps;
      if (x > -20 && x < width + 20) {
        bar(
          context,
          x,
          mid,
          waveHeight,
          10,
          match.k === "s" ? "#8FA9FF" : "#FF7A59",
        );
      }
    }
    bar(context, width / 2, mid - 6, height * 0.66, 5, "#FFD23F");
    const clock = $("#clk");
    if (clock) clock.textContent = fmt(time);
  };

  const playhead = new Spring(
    0,
    (value) => {
      time = value;
      ridew();
    },
    1,
    0.16,
  );

  function show(index: number) {
    if (stop === index) return;
    stop = index;
    const line = LINES[index];
    if (!line) return;
    const match =
      line.k === "n"
        ? null
        : hits(line.k === "i" ? fileById("lease") : call, "deposit").find(
            (item) => item.t === line.t,
          );
    lyricsEl.innerHTML = match
      ? `<small class="${line.k}">${ico(line.k === "i" ? "im" : line.k)}${line.k === "i" ? "And in your photos" : `${line.k === "s" ? "Heard" : "Seen on screen"} at ${fmt(match.t)}`}</small><div>${lit(match.x, "deposit")}</div>`
      : `<small class="n">${"x" in line ? line.x : ""}</small><div>${"h" in line ? line.h : ""}</div>`;
    anim(
      lyricsEl.lastElementChild,
      [
        { transform: "translateY(26px)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 380, easing: SOFT },
    );
    if (match) {
      rider.mood("happy").hop(0.75);
      setTimeout(() => rider.mood("look"), 800);
    } else {
      rider.mood("listen");
    }
    ridew();
  }

  function scrub() {
    if (reduced) return;
    const p = progress();
    let index = 1;
    while (index < STOPS.length - 1 && p > (STOPS[index]?.[0] ?? 1)) index++;
    const from = STOPS[index - 1];
    const to = STOPS[index];
    if (!from || !to) return;
    const k = clamp((p - from[0]) / (to[0] - from[0] || 1), 0, 1);
    const eased = k * k * (3 - 2 * k);
    const next = lerp(from[1], to[1], eased);
    if (Math.abs(next - playhead.t) > 0.01) {
      rider.R.kick(clamp((next - playhead.t) * 8, -90, 90));
      playhead.to(next);
    } else if (p < 0.14) {
      ridew();
    }
    show(p < 0.18 ? 0 : p < 0.43 ? 1 : p < 0.7 ? 2 : p < 0.85 ? 3 : 4);
  }

  if (reduced) {
    show(3);
    time = 425;
    const screen = $("#screen .v");
    if (screen) screen.innerHTML = artImg("costs");
  }

  return { scrub, ridew, playhead };
}
