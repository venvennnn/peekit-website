import { $, $$, calm } from "./dom";
import { anim, spray } from "./motion";
import { peekit } from "./runtime-config";
import { ui } from "./state";

type Kind = "windows" | "mac" | "play";

const META: Record<Kind, { label: string; short: string; name: string }> = {
  windows: {
    label: "Download for Windows",
    short: "Windows",
    name: "Windows",
  },
  mac: { label: "Download for Mac", short: "Mac", name: "Mac" },
  play: {
    label: "Get it on Google Play",
    short: "Google Play",
    name: "Google Play",
  },
};

let noteTimer = 0;

export function tell(message: string) {
  const note = $("#note");
  if (!note) return;
  note.textContent = message;
  note.classList.add("on");
  clearTimeout(noteTimer);
  noteTimer = window.setTimeout(() => note.classList.remove("on"), 3200);
}

function resolve(kind: Kind) {
  const test =
    kind === "play" && !peekit.links.play && Boolean(peekit.links.playTest);
  const href = test ? peekit.links.playTest : peekit.links[kind];
  const meta = META[kind];
  return {
    href,
    test,
    label: test ? "Join the Android test" : meta.label,
    short: test ? "Android test" : meta.short,
    soon: `Peekit for ${meta.name} isn’t out yet. It’s coming soon.`,
  };
}

export function bindDownloads() {
  for (const link of $$("[data-dl]")) {
    const kind = (link as HTMLElement).dataset.dl as Kind;
    const state = resolve(kind);
    const plain = link.hasAttribute("data-plain");
    if (!plain) {
      const label = link.closest("#dock") ? state.short : state.label;
      const span = $("span", link);
      if (span) span.textContent = label;
    }
    if (state.href) {
      link.setAttribute("href", state.href);
      link.removeAttribute("role");
    } else {
      link.setAttribute("href", "#get");
    }

    const go = (event: Event) => {
      const rect = link.getBoundingClientRect();
      if (!state.href) {
        event.preventDefault();
        tell(state.soon);
      }
      spray(rect.left + rect.width / 2, rect.top + 4);
      ui.hero?.mood("happy").hop(0.5);
    };
    link.addEventListener("click", go);
    link.addEventListener("pointerenter", () => {
      const icon = $(".i", link);
      anim(
        icon,
        [
          { transform: "none" },
          { transform: "translateY(-7px) rotate(-8deg)", offset: 0.35 },
          { transform: "none" },
        ],
        { duration: 460, easing: "ease-out" },
      );
    });
  }

  for (const node of $$("[data-price]")) {
    node.textContent = `${peekit.price} once`;
  }
  for (const node of $$("[data-mail]")) {
    if (peekit.email.includes("@")) {
      node.setAttribute("href", `mailto:${peekit.email}`);
      node.textContent = "Contact";
    } else {
      node.setAttribute("href", "/support");
      node.textContent = `Contact: ${peekit.email}`;
    }
  }

  if (calm.matches) {
    /* reduced motion still uses the same download actions */
  }
}
