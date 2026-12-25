import { attachCharacter } from "./character";
import { $, calm } from "./dom";
import { spray } from "./motion";
import { Spring } from "./spring";

export function bindEnd() {
  const host = $("#big > div");
  const big = $("#big");
  if (!host || !big) return;
  const character = attachCharacter(host);
  const spring = new Spring(
    1,
    (value) => {
      host.style.transform = `translateY(${value * 105}%)`;
    },
    0.5,
    0.6,
  ) as Spring & { did?: number };
  new IntersectionObserver(
    ([entry]) => {
      if (!entry) return;
      if (entry.isIntersecting) {
        spring.to(0.04);
        character.mood("look");
        if (!spring.did) {
          spring.did = 1;
          const rect = big.getBoundingClientRect();
          setTimeout(
            () =>
              spray(
                rect.left + rect.width / 2,
                Math.min(innerHeight - 60, rect.top + 80),
                40,
              ),
            500,
          );
        }
        setTimeout(() => character.mood("happy"), 900);
        setTimeout(() => character.mood("idle"), 1900);
      } else if (entry.boundingClientRect.top > 0) {
        spring.set(calm.matches ? 0 : 1);
      }
    },
    { threshold: 0.2 },
  ).observe(big);
  big.addEventListener("click", () => character.mood("happy").hop(0.8));
}
