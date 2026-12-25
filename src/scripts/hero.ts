import { attachCharacter } from "./character";
import { $, $$, calm, clamp } from "./dom";
import { anim, readPhoto } from "./motion";
import {
  artImg,
  fileById,
  hits,
  lit,
  tag,
  wrapWords,
  type SampleFile,
} from "./samples";
import { Spring } from "./spring";
import { ui } from "./state";
import { bar, fit } from "./wave";

const SCENES: [string, string, number][] = [
  ["deposit", "call", 138],
  ["refundable", "lease", 0],
  ["password", "router", 52],
  ["basil", "pasta", 215],
  ["error", "standup", 240],
];

type Mini = {
  f: SampleFile;
  el: HTMLElement;
  i: number;
  X: Spring;
  Y: Spring;
  W: Spring;
  H: Spring;
};

export function bindHero() {
  const hero = $("#top");
  const duo = $("#duo");
  const sit = $("#sit");
  const fist = $("#fist");
  const stage = $("#stage");
  const lap = $("#lap");
  const mob = $("#mob");
  const halt = $("#halt") as HTMLButtonElement | null;
  if (!hero || !duo || !sit || !fist || !stage || !lap || !mob || !halt) return;
  const heroEl = hero;
  const sitEl = sit;
  const fistEl = fist;
  const stageEl = stage;
  const lapEl = lap;
  const mobEl = mob;

  const character = attachCharacter($("#sit > div") as HTMLElement);
  ui.hero = character;
  const laptopBlip = attachCharacter($("#mbar i") as HTMLElement);
  const phoneBlip = attachCharacter($("#mpip") as HTMLElement);
  const typed = $("#mbar b") as HTMLElement;
  const buttons = $$(".btn", duo);
  let seated = 0;
  let pop = 0;
  let seatX = 0;
  let seatY = 0;

  const seat = () => {
    const button = buttons[seated];
    if (!button) return;
    seatX = button.offsetLeft + button.offsetWidth / 2;
    seatY = button.offsetTop;
    drawSeat();
  };
  function drawSeat() {
    sitEl.style.transform = `translate(${seatX}px,${seatY}px)`;
    const inner = character.el.parentNode as HTMLElement;
    inner.style.transform = `translateY(${(1 - pop) * 70}px)`;
    fistEl.style.transform = `translate(${seatX}px,${seatY}px) scale(${clamp(pop * 3, 0, 1)})`;
  }
  const popSpring = new Spring(
    0,
    (value) => {
      pop = value;
      drawSeat();
    },
    0.45,
    0.42,
  );

  function sitOn(index: number) {
    if (seated === index || innerWidth <= 820) return;
    seated = index;
    character.mood("look");
    popSpring.to(0, {
      damp: 1,
      resp: 0.16,
      done() {
        seat();
        const rect = buttons[seated]?.getBoundingClientRect();
        if (rect) character.look(rect.left + rect.width / 2, rect.top + 200);
        popSpring.to(1, { damp: 0.45, resp: 0.4 });
        setTimeout(() => character.mood("happy"), 160);
        setTimeout(() => character.mood("idle").ahead(), 1100);
      },
    });
  }
  buttons.forEach((button, index) => {
    button.addEventListener("pointerenter", () => sitOn(index));
    button.addEventListener("focus", () => sitOn(index));
  });

  const minis: Mini[] = [
    "call",
    "router",
    "pasta",
    "lease",
    "reel",
    "standup",
    "bank",
    "paint",
  ].map((id, index) => {
    const file = fileById(id);
    const el = document.createElement("div");
    el.className = "mini";
    el.innerHTML = `<div class="p">${artImg(file.art)}</div><span></span>`;
    $("#mwall")?.append(el);
    const mini = { f: file, el, i: index } as unknown as Mini;
    const draw = () => {
      el.style.transform = `translate(${mini.X.x}px,${mini.Y.x}px) rotate(${clamp(mini.X.v * 0.004, -6, 6)}deg)`;
    };
    mini.X = new Spring(0, () => mini.Y && draw(), 0.76, 0.5);
    mini.Y = new Spring(0, () => draw(), 0.76, 0.5);
    mini.W = new Spring(
      200,
      (value) => {
        el.style.width = `${value}px`;
      },
      0.8,
      0.45,
    );
    mini.H = new Spring(
      125,
      (value) => {
        (el.firstChild as HTMLElement).style.height = `${value}px`;
      },
      0.8,
      0.45,
    );
    return mini;
  });

  function layoutMinis(query: string, instant?: boolean) {
    const matched = query
      ? minis.filter((mini) => hits(mini.f, query).length)
      : minis;
    const count = matched.length;
    minis.forEach((mini) => {
      const slot = matched.indexOf(mini);
      let x: number;
      let y: number;
      let width: number;
      let height: number;
      mini.el.classList.toggle("hit", Boolean(query) && slot >= 0);
      if (slot < 0) {
        x = mini.X.t;
        y = 640;
        width = mini.W.t;
        height = mini.H.t;
      } else if (!query) {
        x = 20 + (slot % 4) * 210;
        y = 100 + Math.floor(slot / 4) * 230;
        width = 196;
        height = 210;
      } else {
        const columns = Math.min(count, 3);
        const gap = 18;
        if (slot >= 3) {
          x = mini.X.t;
          y = 640;
          width = mini.W.t;
          height = mini.H.t;
        } else {
          width = count === 1 ? 470 : (836 - gap * (columns - 1)) / columns;
          height = count === 1 ? 265 : 200;
          x = count === 1 ? 203 : 20 + slot * (width + gap);
          y = 104;
          const match = hits(mini.f, query)[0];
          const caption = $("span", mini.el);
          if (match && caption) {
            caption.innerHTML = `<b>${tag(mini.f, match.t)}</b>${lit(match.x, query)}`;
          }
        }
      }
      const options = { wait: instant ? 0 : Math.max(0, slot) * 0.04 };
      for (const [spring, target] of [
        [mini.X, x],
        [mini.Y, y],
        [mini.W, width],
        [mini.H, height],
      ] as const) {
        if (instant) spring.set(target);
        else spring.to(target, options);
      }
    });
  }

  let phoneFile = fileById("call");
  let phoneQuery = "deposit";
  let words: HTMLElement[] = [];
  const playhead = new Spring(
    0,
    (time) => {
      const canvas = $("#mwave canvas") as HTMLCanvasElement | null;
      if (!canvas) return;
      const [context, width, height] = fit(canvas);
      const count = Math.floor(width / 6.5);
      const px = clamp((time / Math.max(phoneFile.len, 1)) * width, 0, width);
      for (let index = 0; index < count; index++) {
        const x = ((index + 0.5) * width) / count;
        const near = Math.exp(-(((x - px) / 26) ** 2));
        bar(
          context,
          x,
          height / 2,
          Math.max(
            4,
            Math.min(
              1,
              (0.16 +
                0.7 *
                  Math.abs(
                    Math.sin(index * 1.7 + phoneFile.len) *
                      Math.cos(index * 0.43),
                  ) *
                  (0.55 + 0.45 * Math.sin(index * 0.11 + phoneFile.len) ** 2)) *
                0.62 +
                near * 0.4,
            ) * height,
          ),
          3.5,
          x < px ? "#fff" : "#3A4D92",
        );
      }
      for (const match of hits(phoneFile, phoneQuery)) {
        bar(
          context,
          (match.t / phoneFile.len) * width,
          height / 2,
          height * 0.95,
          6,
          match.k === "s" ? "#8FA9FF" : "#FF7A59",
        );
      }
      const goal = playhead.goal || 1;
      const k = clamp(time / goal, 0, 1);
      const fly = playhead.fly ? -4 * k * (1 - k) * 46 : 0;
      const pip = $("#mpip");
      if (pip) {
        pip.style.transform = `translate(${px}px,${fly}px) rotate(${playhead.fly ? 360 * k : 0}deg)`;
      }
      const clock = $("#mtime");
      if (clock) clock.textContent = format(time);
    },
    1,
    0.8,
  ) as Spring & { goal?: number; fly?: boolean };

  function format(seconds: number) {
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  }

  let laterQueue: number[] = [];
  const later = (fn: () => void, ms: number) => {
    if (calm.matches) fn();
    else laterQueue.push(window.setTimeout(fn, ms));
  };

  function playPhone(id: string, query: string, time: number) {
    phoneFile = fileById(id);
    phoneQuery = query;
    const pic = $("#mpic");
    if (!pic) return;
    const previous = pic.lastChild;
    const frame = document.createElement("div");
    frame.innerHTML = artImg(phoneFile.art);
    pic.append(frame);
    const line =
      phoneFile.s.find((item) => item[0] === time) ||
      phoneFile.x.find((item) => item[1].toLowerCase().includes(query));
    mobEl.classList.toggle("photo", !phoneFile.len);
    anim(
      frame,
      [{ transform: "translateY(100%) scale(.7)" }, { transform: "none" }],
      { duration: 560 },
    );
    setTimeout(() => previous && previous.remove(), calm.matches ? 0 : 520);
    const caption = $("#mline");
    if (caption && line) caption.innerHTML = wrapWords(lit(line[1], query));
    words = $$("#mline .w");
    if (!phoneFile.len) {
      playhead.goal = 1;
      playhead.fly = false;
      const clock = $("#mtime");
      if (clock) clock.textContent = "Found in a photo";
      const image = $("img", frame);
      if (image) readPhoto(frame, image);
      words.forEach((word, index) =>
        later(() => word.classList.add("on"), 1300 + index * 110),
      );
      return;
    }
    playhead.set(0);
    playhead.goal = time;
    playhead.fly = !calm.matches;
    phoneBlip.mood("look");
    playhead.to(time, {
      wait: 0.35,
      resp: 0.75,
      done() {
        playhead.fly = false;
        playhead.draw(playhead.x);
        phoneBlip.mood("happy").nod();
        frame.className = `playing talk${line?.[2] || ""}`;
        words.forEach((word, index) =>
          later(() => word.classList.add("on"), 200 + index * 190),
        );
      },
    });
  }

  let sceneIndex = 0;
  let running = true;
  let visible = true;
  function scene() {
    laterQueue.forEach(clearTimeout);
    laterQueue = [];
    const next = SCENES[sceneIndex++ % SCENES.length];
    if (!next) return;
    const [query, id, time] = next;
    laptopBlip.mood("look");
    typed.textContent = "";
    layoutMinis("");
    [...query].forEach((_, index) =>
      later(
        () => {
          typed.textContent = query.slice(0, index + 1);
          laptopBlip.nod();
          if (index === 2 || index === query.length - 1) layoutMinis(query);
        },
        700 + index * 110,
      ),
    );
    const typedAt = 700 + query.length * 110;
    later(() => laptopBlip.mood("happy").hop(0.35), typedAt + 250);
    later(() => playPhone(id, query, time), typedAt + 500);
    if (!calm.matches) later(scene, typedAt + 5600);
  }

  halt.onclick = () => {
    running = !running;
    halt.setAttribute(
      "aria-label",
      running ? "Pause the animation" : "Play the animation",
    );
    halt.querySelector("use")?.setAttribute("href", running ? "#pa" : "#pl");
    if (running) scene();
    else {
      laterQueue.forEach(clearTimeout);
      laterQueue = [];
    }
  };
  if (calm.matches) halt.hidden = true;

  let rise = 0;
  let tiltX = 0;
  let tiltY = 0;
  let scale = 1;
  const phoneRise = new Spring(1, () => {}, 0.62, 0.7);
  const place = () => {
    const scrolled = clamp(scrollY, 0, 1100);
    const motion = calm.matches ? 0 : 1;
    lapEl.style.transform = `translate(${-tiltX * 10 * motion}px,${(1 - rise) * 560 + scrolled * 0.1 * motion - tiltY * 6 * motion}px) rotate(${(1 - rise) * -7}deg)`;
    mobEl.style.transform = `translate(${tiltX * 20 * motion}px,${(1 - phoneRise.x) * 620 - scrolled * 0.16 * motion + tiltY * 12 * motion}px) rotate(${(1 - phoneRise.x) * 14}deg)`;
  };
  const riseSpring = new Spring(
    1,
    (value) => {
      rise = value;
      place();
    },
    0.7,
    0.7,
  );
  const tiltXSpring = new Spring(
    0,
    (value) => {
      tiltX = value;
      place();
    },
    1,
    0.5,
  );
  const tiltYSpring = new Spring(
    0,
    (value) => {
      tiltY = value;
      place();
    },
    1,
    0.5,
  );
  phoneRise.draw = place;
  rise = 1;

  heroEl.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      tiltXSpring.to((event.clientX / innerWidth) * 2 - 1);
      tiltYSpring.to((event.clientY / innerHeight) * 2 - 1);
      if (character.el.dataset.mood === "idle") {
        character.look(event.clientX, event.clientY);
      }
    },
    { passive: true },
  );

  function sizeHero() {
    const phone = innerWidth <= 820;
    if (phone) seated = 1;
    seat();
    const note = $("#top .note");
    const wrap = $("#top .wrap");
    if (!note || !wrap) return;
    const top =
      note.offsetTop + note.offsetHeight + wrap.offsetTop + (phone ? 22 : 26);
    scale = phone
      ? Math.min(0.92, innerWidth / 640)
      : Math.min(
          1.12,
          (innerWidth - 40) / 1180,
          Math.max(0.8, (innerHeight - top) / 345),
        );
    stageEl.style.transform = `scale(${scale})`;
    stageEl.style.top = `${top}px`;
    if (phone) {
      lapEl.style.left = `${590 - innerWidth / 2 / scale + 16}px`;
      lapEl.style.width = "";
    } else {
      lapEl.style.left = "";
    }
    mobEl.style.right = phone ? `${590 - innerWidth / 2 / scale + 16}px` : "";
  }

  layoutMinis("", true);
  phoneFile = fileById("pasta");
  phoneQuery = "basil";
  const pic = $("#mpic");
  if (pic) pic.innerHTML = `<div>${artImg("pasta")}</div>`;
  const line = $("#mline");
  if (line)
    line.innerHTML = wrapWords(lit(phoneFile.s[2]?.[1] || "", phoneQuery));
  playhead.goal = 215;
  playhead.set(215);

  const pauseWhenHidden = () => {
    if (document.hidden) {
      laterQueue.forEach(clearTimeout);
      laterQueue = [];
    } else if (running && visible) {
      scene();
    }
  };
  document.addEventListener("visibilitychange", pauseWhenHidden);

  document.fonts.ready.then(() => {
    sizeHero();
    if (calm.matches) {
      popSpring.set(1);
      sceneIndex = 0;
      const first = SCENES[0];
      if (first) {
        typed.textContent = first[0];
        layoutMinis(first[0], true);
        playPhone(first[1], first[0], first[2]);
      }
      return;
    }
    $$("#top h1 .hw").forEach((word, index) =>
      anim(
        word,
        [
          { transform: "translateY(70px) rotate(6deg)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 620, delay: 60 + index * 75 },
      ),
    );
    buttons.forEach((button, index) =>
      anim(
        button,
        [
          { transform: "scale(.6)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 560, delay: 380 + index * 90 },
      ),
    );
    riseSpring.set(0);
    phoneRise.set(0);
    riseSpring.to(1, { wait: 0.35 });
    phoneRise.to(1, { wait: 0.55 });
    popSpring.set(0);
    character.mood("look");
    popSpring.to(0.5, { wait: 0.8, damp: 0.8 });
    setTimeout(() => character.look(-500, 300), 1100);
    setTimeout(() => character.look(3000, 300), 1400);
    setTimeout(() => {
      character.ahead();
      character.mood("happy");
      popSpring.to(1, { damp: 0.42, resp: 0.42 });
    }, 1750);
    setTimeout(() => character.mood("idle"), 2600);
    setTimeout(() => {
      if (running && visible) scene();
    }, 1500);
    new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = Boolean(entry?.isIntersecting);
      if (!visible) {
        laterQueue.forEach(clearTimeout);
        laterQueue = [];
      } else if (!was && running) {
        scene();
      }
    }).observe(heroEl);
  });

  return { sizeHero, place };
}
