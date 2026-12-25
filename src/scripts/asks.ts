import { $, calm, clamp, seen } from "./dom";
import { artImg, fileById, hits, lit, tag } from "./samples";
import { Spring } from "./spring";

const QUESTIONS: [string, string, string][] = [
  ["What was the Wi-Fi password?", "router", "password"],
  ["How much did the landlord say?", "call", "deposit"],
  ["When does the basil go in?", "pasta", "basil"],
  ["Which error did she see?", "standup", "error 403"],
  ["Where’s that photo of the lease?", "lease", "lease"],
  ["Who pays for repainting?", "paint", "repainting"],
];

export function bindAsks() {
  const list = $("#asks ol");
  const deck = $("#deck");
  if (!list || !deck) return;
  let touched = 0;
  let round = 0;
  let current = -1;
  const figures = QUESTIONS.map(([question, id, query], index) => {
    const file = fileById(id);
    const match = hits(file, query)[0];
    const item = document.createElement("li");
    item.innerHTML = `<button type="button" aria-pressed="false">${question}</button>`;
    list.append(item);
    const figure = document.createElement("figure");
    figure.innerHTML = `<div class="p">${artImg(file.art)}</div><figcaption><b>${tag(file, match?.t || 0)}</b>${lit(match?.x || "", query)}<small>${file.name}</small></figcaption>`;
    deck.append(figure);
    const card = {
      el: figure,
      b: item.firstChild as HTMLButtonElement,
      S: null as unknown as Spring,
    };
    card.S = new Spring(
      1,
      (value) => {
        figure.style.transform = `translate(${value * 34}%,${Math.abs(value) * 10}%) rotate(${value * 9}deg) scale(${1 - Math.abs(value) * 0.12})`;
        figure.style.opacity = String(
          clamp(1.15 - Math.abs(value) * 1.15, 0, 1),
        );
      },
      0.74,
      0.46,
    );
    const choose = () => {
      touched = 1;
      pick(index);
    };
    card.b.onclick = choose;
    card.b.onpointerenter = (event) => {
      if (event.pointerType === "mouse") choose();
    };
    card.b.onfocus = choose;
    return card;
  });

  function pick(index: number) {
    if (current === index) return;
    const direction = index > current ? 1 : -1;
    figures.forEach((card, slot) => {
      card.b.setAttribute("aria-pressed", String(slot === index));
      card.el.setAttribute("aria-hidden", String(slot !== index));
      if (slot === index) {
        if (Math.abs(card.S.x) > 0.9) card.S.set(direction);
        card.el.style.zIndex = "2";
        card.S.to(0);
      } else {
        card.el.style.zIndex = "1";
        if (slot === current) card.S.to(-direction);
        else if (slot !== current && Math.abs(card.S.t) < 1)
          card.S.to(-direction);
        else if (current < 0) card.S.set(1);
      }
    });
    current = index;
  }

  pick(0);
  let timer = 0;
  const section = $("#asks .two");
  if (!section) return;
  seen(
    section,
    () => {
      clearInterval(timer);
      timer = window.setInterval(() => {
        if (
          touched ||
          calm.matches ||
          document.hidden ||
          ++round > QUESTIONS.length
        ) {
          clearInterval(timer);
          return;
        }
        pick((current + 1) % QUESTIONS.length);
      }, 2300);
    },
    () => clearInterval(timer),
    { threshold: 0.5 },
  );
}
