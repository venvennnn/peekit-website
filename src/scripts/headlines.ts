import { $, $$, calm, seen } from "./dom";
import { anim } from "./motion";
import { wrapWords } from "./samples";

export function bindHeadlines() {
  for (const heading of $$("main h2, #end h2")) {
    if (heading.id === "h-ride") continue;
    heading.innerHTML = heading.innerHTML
      .split(/(<br\s*\/?>|\s+)/)
      .map((word) =>
        !word.trim() || /^<br/.test(word)
          ? word
          : `<span class="hw">${word}</span>`,
      )
      .join("");
    if (calm.matches) continue;
    const words = $$(".hw", heading);
    words.forEach((word) => {
      word.style.opacity = "0";
    });
    let played = 0;
    seen(
      heading,
      () => {
        if (played) return;
        played = 1;
        words.forEach((word, index) => {
          word.style.opacity = "";
          anim(
            word,
            [
              {
                transform: `translateY(60px) rotate(${index % 2 ? 7 : -7}deg)`,
                opacity: 0,
              },
              { transform: "none", opacity: 1 },
            ],
            { duration: 600, delay: index * 55 },
          );
        });
      },
      undefined,
      { threshold: 0.35 },
    );
  }

  const lit = $("#lit");
  if (!lit) return;
  lit.innerHTML = wrapWords(lit.innerHTML);
}

export function revealPrivacyWords() {
  const lit = $("#lit");
  if (!lit) return;
  const words = $$(".w", lit);
  const rect = lit.getBoundingClientRect();
  const progress = calm.matches
    ? 2
    : Math.min(
        1.01,
        Math.max(0, (innerHeight * 0.86 - rect.top) / (innerHeight * 0.42)),
      );
  words.forEach((word, index) => {
    word.classList.toggle("on", index < progress * words.length);
  });
}
