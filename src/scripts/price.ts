import { $, calm, ico, seen } from "./dom";
import { artImg } from "./samples";
import { Spring } from "./spring";

const ARTS = ["pasta", "standup", "paint", "router", "call", "reel", "bank"];

type Tile = {
  el: HTMLElement;
  x: number;
  s?: number;
  X: Spring;
  P: Spring;
};

export function bindPrice() {
  const roll = $("#roll");
  const record = $("#rec button");
  const status = $("#rec span");
  if (!roll || !record || !status) return { rolls() {} };
  const rollEl = roll;
  const tiles: Tile[] = [];
  let made = 0;

  function tile() {
    const el = document.createElement("i");
    el.innerHTML = `${artImg(ARTS[made++ % ARTS.length] || "pasta")}<span class="lk">${ico("lock")}</span>`;
    rollEl.append(el);
    const item = { el, x: 0 } as Tile;
    item.X = new Spring(
      0,
      (value) => {
        el.style.transform = `translateX(${value}px) scale(${item.s ?? 1})`;
        item.x = value;
      },
      0.8,
      0.45,
    );
    item.P = new Spring(
      1,
      (value) => {
        item.s = value;
        el.style.transform = `translateX(${item.x}px) scale(${value})`;
      },
      0.5,
      0.4,
    );
    tiles.unshift(item);
    return item;
  }

  function rolls(instant?: boolean) {
    const small = innerWidth <= 820;
    const width = rollEl.clientWidth;
    const tileWidth = small ? 68 : 84;
    const overlap = Math.max(
      4,
      Math.min(tileWidth + 8, (width - tileWidth) / 22.5),
    );
    tiles.forEach((item, index) => {
      const x = index * overlap;
      item.el.style.zIndex = String(60 - index);
      item.el.classList.toggle("old", index >= 20);
      if (instant) item.X.set(x);
      else item.X.to(x, { wait: index * 0.012 });
    });
  }

  for (let index = 0; index < 24; index++) tile();
  let dealt = 0;
  seen(
    rollEl,
    () => {
      if (dealt || calm.matches) return;
      dealt = 1;
      tiles.forEach((item, index) => {
        const x = item.X.t;
        item.X.set(-120);
        item.X.to(x, { wait: (23 - index) * 0.03, resp: 0.6 });
        item.P.set(0.4);
        item.P.to(1, { wait: (23 - index) * 0.03 });
      });
    },
    undefined,
    { threshold: 0.6 },
  );
  record.addEventListener("click", () => {
    const next = tile();
    next.X.set(-110);
    next.P.set(0.6);
    next.P.to(1, { wait: 0.1 });
    if (tiles.length > 24) tiles.pop()?.el.remove();
    rolls();
    status.textContent = "New one in. The oldest of the 20 just locked.";
  });
  rolls(true);
  return { rolls };
}
