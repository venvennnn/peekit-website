import { attachCharacter } from "./character";
import { $, $$, calm, seen } from "./dom";
import { anim, readPhoto } from "./motion";
import {
  artImg,
  artUrl,
  fileById,
  fmt,
  hits,
  lit,
  tag,
  type SampleFile,
} from "./samples";
import { Spring } from "./spring";
import { ui } from "./state";
import { waveOf } from "./wave";

type Shot = {
  f: SampleFile;
  el: HTMLButtonElement;
  x: number;
  y: number;
  r: number;
  w: number;
  ar: number;
  home?: number;
  best?: { t: number; x: string; k: string };
  X: Spring;
  Y: Spring;
  R: Spring;
  Z: Spring;
};

const ORDER = [
  "bank",
  "router",
  "paint",
  "pasta",
  "call",
  "reel",
  "standup",
  "lease",
];
const OPEN_QUERY: Record<string, string> = {
  call: "deposit",
  router: "password",
  pasta: "basil",
  standup: "error",
  paint: "repainting",
  reel: "photograph",
  bank: "fixed deposit",
  lease: "deposit",
};

export function bindTry() {
  const section = $("#try");
  const wall = $("#wall");
  const input = $("#q") as HTMLInputElement | null;
  const land = $("#land");
  const form = $("#ask");
  const wipe = $("#wipe");
  if (!section || !wall || !input || !land || !form || !wipe) {
    return { arrange() {}, redrawPlayhead() {} };
  }
  const sectionEl = section;
  const wallEl = wall;
  const inputEl = input;
  const landEl = land;
  const formEl = form;
  const wipeEl = wipe;

  const character = attachCharacter($("#peek > div") as HTMLElement);
  const playheadBlip = attachCharacter($(".pip", land) as HTMLElement);
  let term = "";
  let focus: Shot | null = null;
  let selfPlay = true;
  let width = 0;
  const timers: number[] = [];

  const shots: Shot[] = ORDER.map((id) => {
    const file = fileById(id);
    const el = document.createElement("button");
    el.className = "shot";
    el.type = "button";
    el.innerHTML = `<span class="p">${artImg(file.art)}</span><span class="c"></span>`;
    el.setAttribute("aria-label", `Play ${file.name}`);
    wallEl.append(el);
    const shot = {
      f: file,
      el,
      x: 0,
      y: 0,
      r: 0,
      w: 200,
      ar: file.ar,
    } as Shot;
    const draw = () => {
      el.style.transform = `translate(${shot.x}px,${shot.y}px) rotate(${shot.r + Math.min(7, Math.max(-7, shot.X ? shot.X.v * 0.003 : 0))}deg)`;
    };
    shot.X = new Spring(
      0,
      (value) => {
        shot.x = value;
        draw();
      },
      0.76,
      0.52,
    );
    shot.Y = new Spring(
      900,
      (value) => {
        shot.y = value;
        draw();
      },
      0.76,
      0.52,
    );
    shot.R = new Spring(
      0,
      (value) => {
        shot.r = value;
        draw();
      },
      0.7,
      0.5,
    );
    shot.Z = new Spring(
      200,
      (value) => {
        shot.w = value;
        el.style.width = `${value}px`;
        (el.firstChild as HTMLElement).style.height = `${value / shot.ar}px`;
      },
      0.8,
      0.5,
    );
    el.onclick = () => {
      stopSelf();
      if (focus === shot) {
        focus = null;
        ui.focusOpen = false;
        arrange();
      } else {
        open(shot);
      }
    };
    return shot;
  });

  function arrange(instant?: boolean) {
    width = sectionEl.clientWidth;
    const height = sectionEl.clientHeight - 60;
    const phone = width <= 820;
    const top = sectionEl.getBoundingClientRect().top;
    const tries = $("#tries");
    if (!tries) return 0;
    const base = focus
      ? tries.getBoundingClientRect().top - top + (phone ? 6 : 8)
      : formEl.getBoundingClientRect().bottom - top + (phone ? 14 : 26);
    const room = height - base;
    wallEl.style.top = "0";
    wallEl.style.bottom = "auto";
    const miss = $("#miss");
    if (miss) miss.style.top = `${base + 30}px`;
    const go = (
      shot: Shot,
      x: number,
      y: number,
      w: number,
      r: number,
      index = 0,
    ) => {
      const options = { wait: instant ? 0 : index * 0.035 };
      if (instant) {
        shot.X.set(x);
        shot.Y.set(y);
        shot.R.set(r);
        shot.Z.set(w);
      } else {
        shot.X.to(x, options);
        shot.Y.to(y, options);
        shot.R.to(r, options);
        shot.Z.to(w, options);
      }
    };
    const found = term
      ? shots
          .map((shot) => ({ s: shot, m: hits(shot.f, term) }))
          .filter((item) => item.m.length)
          .sort(
            (a, b) =>
              (b.s.f.len ? b.m.length : 3.5) - (a.s.f.len ? a.m.length : 3.5),
          )
      : [];
    tries.style.visibility = focus ? "hidden" : "";
    ui.refreshDock();
    landEl.hidden = !focus;
    miss?.classList.toggle("on", Boolean(term) && !found.length);
    shots.forEach((shot, index) => {
      const file = shot.f;
      shot.el.classList.remove("hit");
      shot.el.style.zIndex = "1";
      shot.ar =
        file.id === "reel"
          ? 3 / 4
          : file.id === "pasta" || file.id === "bank"
            ? 1
            : file.id === "lease" && focus !== shot
              ? 4 / 5
              : 16 / 10.5;
      shot.el.tabIndex =
        term && !found.some((item) => item.s === shot) ? -1 : 0;
      if (term) {
        if (
          !found.some((item) => item.s === shot) ||
          (focus && focus !== shot)
        ) {
          go(shot, shot.X.t, height + 140, shot.Z.t, (index % 2 ? 1 : -1) * 14);
        }
        return;
      }
      const step = phone ? width / 3.3 : width / (shots.length - 1.6);
      const k = index - (shots.length - 1) / 2;
      const card = phone ? width * 0.33 : Math.min(width / 6.3, 250);
      shot.el.style.zIndex = String(10 - Math.abs(k));
      go(
        shot,
        width / 2 + k * step - card / 2,
        base +
          18 +
          Math.abs(k) ** 1.7 * (phone ? 13 : 12) +
          (index % 2 ? 22 : 0),
        card,
        k * 3.4,
        Math.abs(k),
      );
    });
    if (focus) {
      const card = Math.min(phone ? width - 40 : 560, (room - 136) * focus.ar);
      focus.el.classList.remove("hit");
      go(focus, width / 2 - card / 2, base, card, 0);
      landEl.style.top = `${base + card / focus.ar + 28}px`;
      return found.length;
    }
    const max = phone ? 2 : 5;
    const show = found.slice(0, max);
    const gap = phone ? 14 : 24;
    const total = Math.min(
      width - (phone ? 40 : 80),
      show.length * (phone ? 230 : 270),
    );
    const card = (total - gap * (show.length - 1)) / Math.max(1, show.length);
    const cardHeight = Math.min(phone ? 150 : 210, room - 110);
    show.forEach(({ s, m }, index) => {
      s.ar = card / cardHeight;
      const match = m[0];
      if (!match) return;
      s.el.classList.add("hit");
      s.best = match;
      const caption = $(".c", s.el);
      if (caption)
        caption.innerHTML = `<b>${tag(s.f, match.t)}</b>${lit(match.x, term)}`;
      s.el.style.zIndex = "5";
      go(
        s,
        width / 2 - total / 2 + index * (card + gap),
        base + 8,
        card,
        0,
        index,
      );
    });
    found.slice(max).forEach(({ s }) => go(s, s.X.t, height + 140, s.Z.t, 10));
    return found.length;
  }

  const playhead = new Spring(
    0,
    (time) => {
      if (!focus || !focus.f.len) return;
      const canvas = $("canvas", landEl) as HTMLCanvasElement | null;
      if (!canvas) return;
      const px = waveOf(canvas, focus.f, time, hits(focus.f, term));
      const pip = $(".pip", landEl);
      if (pip) pip.style.transform = `translateX(${px}px)`;
    },
    1,
    0.9,
  );

  function open(shot: Shot) {
    if (!term) {
      inputEl.value = term = OPEN_QUERY[shot.f.id] || "";
      wipeEl.hidden = false;
    }
    const match = hits(shot.f, term)[0];
    if (!match) return;
    focus = shot;
    ui.focusOpen = true;
    arrange();
    const art = shot.f.id === "call" && match.t >= 415 ? "costs" : shot.f.art;
    const image = $("img", shot.el) as HTMLImageElement | null;
    if (image) image.src = artUrl(art);
    const canvas = $("canvas", landEl);
    const pip = $(".pip", landEl);
    if (canvas) canvas.style.display = shot.f.len ? "" : "none";
    if (pip) pip.style.display = shot.f.len ? "" : "none";
    const caption = $("p", landEl);
    if (caption) caption.innerHTML = lit(match.x, term);
    anim(landEl, [{ opacity: 0 }, { opacity: 1 }], {
      duration: 260,
      easing: "ease-out",
      delay: 120,
    });
    const say = $("#say");
    if (say) {
      say.textContent = `${match.k === "s" ? "Said" : "Shown"} at ${fmt(match.t)}: ${match.x}`;
    }
    if (!shot.f.len) {
      const frame = $(".p", shot.el);
      if (frame && image) {
        readPhoto(
          frame,
          image,
          match.x.startsWith("Lease") ? "44% 4%" : "50% 45%",
          1.35,
        );
      }
      if (say) say.textContent = `Found in a photo: ${match.x}`;
      character.mood("happy").hop(0.3);
      return;
    }
    playheadBlip.mood("look");
    playhead.set(0);
    playhead.to(match.t, {
      wait: 0.25,
      done() {
        playheadBlip.mood("happy").hop(0.35);
        character.mood("happy");
      },
    });
  }

  let findTimer = 0;
  function find(value: string, typed?: boolean) {
    term = value.trim().toLowerCase();
    for (const shot of shots) {
      $("img", shot.el)
        ?.getAnimations()
        .forEach((animation) => animation.cancel());
    }
    focus = null;
    ui.focusOpen = false;
    wipeEl.hidden = !value;
    const count = arrange();
    if (!term) {
      character.mood("idle").ahead();
      return;
    }
    if (typed) character.S.kick(0.7);
    const rect = formEl.getBoundingClientRect();
    character.look(rect.left + 90 + value.length * 12, rect.top + 40);
    character.mood(count ? "look" : "lost");
    clearTimeout(findTimer);
    findTimer = window.setTimeout(() => {
      const say = $("#say");
      if (say) {
        say.textContent = count
          ? `${count} files match`
          : "No match in the samples";
      }
      if (count && term) character.mood("happy").hop(0.3);
    }, 420);
  }

  function stopSelf() {
    if (!selfPlay) return;
    selfPlay = false;
    timers.forEach(clearTimeout);
  }

  inputEl.addEventListener("input", () => {
    stopSelf();
    find(inputEl.value, true);
  });
  inputEl.addEventListener("focus", stopSelf);
  const closeOrClear = () => {
    if (focus) {
      focus = null;
      ui.focusOpen = false;
      arrange();
    } else {
      inputEl.value = "";
      find("");
    }
  };
  inputEl.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      const shot = shots
        .filter((item) => item.el.classList.contains("hit"))
        .sort((a, b) => a.X.t - b.X.t)[0];
      if (shot) open(shot);
    }
    if (event.key === "Escape") closeOrClear();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && focus) closeOrClear();
  });
  wipeEl.addEventListener("click", () => {
    stopSelf();
    inputEl.value = "";
    find("");
    inputEl.focus();
  });
  for (const button of $$("#tries button")) {
    button.addEventListener("click", () => {
      stopSelf();
      inputEl.value = button.textContent || "";
      find(inputEl.value, true);
    });
  }

  const peek = new Spring(
    1,
    (value) => {
      const host = $("#peek");
      const inner = character.el.parentNode as HTMLElement;
      if (host) host.style.transform = `translateY(${(1 - value) * 0}px)`;
      inner.style.transform = `translateY(${(1 - value) * 98}px)`;
    },
    0.42,
    0.42,
  );

  const peekaboo = () => {
    if (calm.matches) return;
    peek.set(0);
    character.mood("look");
    const rect = () => formEl.getBoundingClientRect();
    const eye = (side: number) =>
      character.look(
        rect().left + rect().width / 2 + side * 600,
        rect().top - 30,
      );
    peek.to(0.55, { damp: 0.8, resp: 0.4, wait: 0.2 });
    setTimeout(() => eye(-1), 480);
    setTimeout(() => eye(1), 820);
    setTimeout(() => {
      character.ahead();
      peek.to(1, { damp: 0.42, resp: 0.42 });
      if (!term) character.mood("happy");
      setTimeout(() => !term && character.mood("idle"), 700);
    }, 1150);
  };
  $("#peek")?.addEventListener("click", () => {
    peek.to(0, { damp: 1, resp: 0.22, done: peekaboo });
  });
  addEventListener(
    "pointermove",
    (event) => {
      if (
        !term &&
        event.pointerType === "mouse" &&
        character.el.dataset.mood === "idle"
      ) {
        character.look(event.clientX, event.clientY);
      }
    },
    { passive: true },
  );

  document.fonts.ready.then(() => {
    arrange(true);
    if (calm.matches) {
      selfPlay = false;
      return;
    }
    for (const shot of shots) {
      shot.home = shot.Y.t;
      shot.Y.set(shot.home + 520);
    }
    peek.set(0);
    let went = 0;
    seen(
      form,
      () => {
        if (went) return;
        went = 1;
        if (!term) {
          for (const shot of shots) {
            shot.Y.to(shot.home || 0, {
              wait: (Math.abs(shot.X.t + 100 - width / 2) / width) * 0.5,
            });
          }
        }
        peekaboo();
        const word = "deposit";
        [...word].forEach((_, index) =>
          timers.push(
            window.setTimeout(
              () => {
                if (selfPlay) {
                  inputEl.value = word.slice(0, index + 1);
                  find(inputEl.value, true);
                }
              },
              2600 + index * 110,
            ),
          ),
        );
      },
      undefined,
      { threshold: 0.6 },
    );
  });

  return {
    arrange,
    redrawPlayhead: () => {
      if (focus) playhead.draw(playhead.x);
    },
  };
}
