import { bindAsks } from "./asks";
import { startBlinking } from "./character";
import { bindDevices } from "./devices";
import { bindDock } from "./dock";
import { bindDownloads } from "./downloads";
import { bindEdges, drawEdges, onScrollEdges } from "./edges";
import { bindEnd } from "./end";
import { bindHeadlines, revealPrivacyWords } from "./headlines";
import { bindHero } from "./hero";
import { bindOffline } from "./offline";
import { bindPrice } from "./price";
import { bindRide } from "./ride";
import { bindTry } from "./try";

document.documentElement.classList.replace("no-js", "js");

bindDownloads();
startBlinking();
const hero = bindHero();
const search = bindTry();
const ride = bindRide();
bindAsks();
bindOffline();
const price = bindPrice();
const dock = bindDock();
const devices = bindDevices();
bindHeadlines();
bindEnd();
bindEdges();

function onFrame() {
  ride.scrub();
  onScrollEdges();
  hero?.place();
  dock();
  revealPrivacyWords();
  devices();
}

let queued = 0;
addEventListener(
  "scroll",
  () => {
    if (!queued) {
      queued = requestAnimationFrame(() => {
        queued = 0;
        onFrame();
      });
    }
  },
  { passive: true },
);

let lastWidth = 0;
new ResizeObserver(() => {
  if (innerWidth !== lastWidth) {
    lastWidth = innerWidth;
    search.arrange(true);
    price.rolls(true);
  }
  ride.scrub();
  hero?.sizeHero();
  onFrame();
  drawEdges();
  ride.ridew();
  search.redrawPlayhead();
}).observe(document.documentElement);

onFrame();
