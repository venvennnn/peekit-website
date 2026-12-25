import { $, calm } from "./dom";
import { Spring } from "./spring";

export type Mood = "idle" | "look" | "lost" | "happy" | "sleep" | "listen";

export type Character = {
  el: SVGSVGElement;
  look: (x: number, y: number) => void;
  ahead: () => void;
  mood: (mood: Mood) => Character;
  hop: (power?: number) => Character;
  nod: () => Character;
  tilt: (degrees: number) => void;
  blink: () => void;
  R: Spring;
  S: Spring;
};

const characters: Character[] = [];

export function attachCharacter(host: HTMLElement): Character {
  const el = $("svg", host) as SVGSVGElement;
  const pupils = $(".pup", el) as SVGGElement;
  const lids = $(".lids", el) as SVGGElement;
  let px = 0;
  let py = 0;
  let y = 0;
  let squash = 0;
  let rot = 0;
  const eyes = () => pupils.setAttribute("transform", `translate(${px} ${py})`);
  const body = () => {
    el.style.transform = `translateY(${y}px) rotate(${rot}deg) scale(${1 + squash * 0.5},${1 - squash})`;
  };
  const X = new Spring(
    0,
    (value) => {
      px = value;
      eyes();
    },
    1,
    0.22,
  );
  const Y = new Spring(
    0,
    (value) => {
      py = value;
      eyes();
    },
    1,
    0.22,
  );
  let hit = 0;
  const jump = new Spring(
    0,
    (value) => {
      y = Math.min(0, value);
      if (value > 0 && jump.v > 60 && !hit) {
        hit = 1;
        squashSpring.kick(Math.min(9, jump.v / 90));
      }
      body();
    },
    0.62,
    0.42,
  );
  const squashSpring = new Spring(
    0,
    (value) => {
      squash = value;
      body();
    },
    0.42,
    0.3,
  );
  const rotate = new Spring(
    0,
    (value) => {
      rot = value;
      body();
    },
    0.5,
    0.4,
  );

  const character: Character = {
    el,
    look(x, yy) {
      const rect = el.getBoundingClientRect();
      if (!rect.width) return;
      const dx = x - rect.left - rect.width / 2;
      const dy = yy - rect.top - rect.height * 0.4;
      const distance = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, distance / 160) * 5.5;
      X.to((dx / distance) * reach);
      Y.to((dy / distance) * reach);
    },
    ahead() {
      X.to(0);
      Y.to(0);
    },
    mood(next) {
      if (el.dataset.mood === next) return character;
      el.dataset.mood = next;
      rotate.to(next === "lost" ? -11 : next === "sleep" ? 5 : 0);
      return character;
    },
    hop(power = 1) {
      hit = 0;
      squashSpring.kick(1.5);
      jump.kick(-520 * power);
      return character;
    },
    nod() {
      squashSpring.kick(2.6);
      return character;
    },
    tilt(degrees) {
      rotate.to(degrees);
    },
    blink() {
      lids.style.transform = "scaleY(.08)";
      setTimeout(() => {
        lids.style.transform = "";
      }, 110);
    },
    R: rotate,
    S: squashSpring,
  };
  characters.push(character);
  return character;
}

export function startBlinking() {
  const timer = setInterval(() => {
    if (calm.matches || document.hidden) return;
    for (const character of characters) {
      if (character.el.isConnected && Math.random() < 0.45) character.blink();
    }
  }, 2300);
  return timer;
}
