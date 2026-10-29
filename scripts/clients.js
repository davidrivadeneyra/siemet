import { scrambleText } from "./scramble-text.js";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function initClientWall(root) {
  const wall = root.querySelector("[data-client-wall-list]");
  const cards = [...(wall?.querySelectorAll("[data-client-card]") ?? [])];
  if (!wall || cards.length < 2 || wall.dataset.sliderReady) return;
  wall.dataset.sliderReady = "true";

  const track = document.createElement("div");
  track.className = "clients__track";
  cards.forEach((card) => track.appendChild(card));
  wall.appendChild(track);

  wall.addEventListener("pointerover", (event) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const card = event.target.closest("[data-client-card]");
    if (!card || card.contains(event.relatedTarget)) return;
    scrambleText(card.querySelector("[data-client-label]"));
  });

  const preference = window.matchMedia(MOTION_QUERY);
  let animation;
  let inView = true;

  function syncPlayback() {
    const paused = document.hidden || !inView || wall.contains(document.activeElement);
    if (paused) animation?.pause();
    else animation?.play();
  }

  function rebuild() {
    const phase = animation ? (Number(animation.currentTime) / animation.effect.getTiming().duration) % 1 : 0;
    animation?.cancel();
    animation = undefined;
    track.querySelectorAll("[data-client-clone]").forEach((clone) => clone.remove());
    const columns = window.matchMedia("(max-width: 47.99rem)").matches ? 2 : window.matchMedia("(max-width: 61.99rem)").matches ? 3 : 5;
    const cardWidth = columns === 5 ? Math.min(wall.clientWidth / columns, 280) : wall.clientWidth / columns;
    track.style.setProperty("--client-card-width", `${cardWidth}px`);
    if (preference.matches || !track.animate || !cardWidth) return;

    const distance = cardWidth * cards.length;
    // Repeat enough logos to cover the viewport even with a short client list.
    const repetitions = Math.ceil(wall.clientWidth / distance) + 1;
    for (let repeat = 0; repeat < repetitions; repeat += 1) {
      cards.forEach((card) => {
        const clone = card.cloneNode(true);
        clone.dataset.clientClone = "true";
        clone.setAttribute("aria-hidden", "true");
        clone.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
        track.appendChild(clone);
      });
    }
    animation = track.animate(
      [{ transform: "translateX(0)" }, { transform: `translateX(-${distance}px)` }],
      { duration: distance / 40 * 1000, iterations: Infinity, easing: "linear" },
    );
    animation.currentTime = phase * distance / 40 * 1000;
    syncPlayback();
  }

  new ResizeObserver(rebuild).observe(wall);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    }).observe(wall);
  }
  ["focusin", "focusout"].forEach((event) => wall.addEventListener(event, syncPlayback));
  document.addEventListener("visibilitychange", syncPlayback);
  preference.addEventListener("change", rebuild);
  rebuild();
}
