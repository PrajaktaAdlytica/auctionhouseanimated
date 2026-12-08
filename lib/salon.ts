import {setDistance} from "./wing";
import {createGallery} from "./gallery-camera";
import {rooms, stations, passages, type Room} from "./tour";

export function mountSalon(walk: HTMLElement, room: Room) {
  const {stops: route, target, label} = rooms[room];
  const arch = walk.querySelector<HTMLElement>(".art-deco-stop");
  const archCamera = arch?.querySelector<HTMLElement>(".room-camera");
  const titles = Array.from(walk.querySelectorAll<HTMLElement>(".room-title"));
  const events = new AbortController();
  const {signal} = events;
  const stage = walk.querySelector<HTMLElement>(".salon")!;
  const canvas = walk.querySelector("canvas")!;
  const track = Array.from(walk.querySelectorAll<HTMLAnchorElement>(".trail nav a"));
  const lines = Array.from(walk.querySelectorAll<HTMLElement>(".distance"));
  const next = walk.querySelector<HTMLAnchorElement>("#down")!;
  const enterEra = walk.querySelector<HTMLAnchorElement>(".enter-era")!;
  const skip = walk.querySelector<HTMLAnchorElement>(".skip-tour")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const motionOff = new URLSearchParams(location.search).get("motion") === "off";
  const portrait = matchMedia("(max-aspect-ratio: 4/5)");
  const root = walk;
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const ease = (n: number) => n * n * (3 - 2 * n);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  let tick = 0,
    active = -1,
    renderer: ReturnType<typeof createGallery> | null = null,
    loadId = 0,
    visible = true,
    frame = 0;
  let stops: number[] = [],
    top = 0,
    range = 0;
  function render() {
    tick = 0;
    paint(clamp((window.scrollY - top) / range) * (route.length - 1));
  }
  function paint(travel: number) {
    if (!root.classList.contains("walk")) return;
    // The last leg always passes the same column, whether the visitor started
    // in the salon, at the stones or at the necklace.
    const crossing = clamp(travel - (route.length - 2));
    const p = room === "jewellery" ? Math.max(2, 3 - travel) : Math.min(3, route[0] + travel);
    if (arch && archCamera) {
      const pan = ease(clamp((crossing - 0.025) / 0.45));
      arch.hidden = pan === 0;
      stage.style.setProperty("--turn", String(pan));
      setDistance(archCamera, ease(clamp((crossing - 0.34) / 0.66)));
    }
    if (renderer && visible) renderer.draw(p);
    if (!renderer) {
      stage.style.setProperty("--approach", String(ease(clamp(p))));
      stage.style.setProperty("--stones-in", String(ease(clamp((p - 0.22) / 0.57))));
      stage.style.setProperty("--stone-scale", String(1 + 0.8 * ease(clamp(p - 1))));
      stage.style.setProperty("--case-in", String(ease(clamp((p - 1.45) / 0.4))));
      stage.style.setProperty("--sapphire-in", String(ease(clamp(1 - Math.abs(2 - p) * 1.55))));
    }
    const opening = ease(clamp(1 - p / 0.29));
    stage.style.setProperty("--opening", String(opening));
    stage.style.setProperty("--lift", -16 * (1 - opening) + "px");
    for (const title of titles) {
      const stop = Number(title.dataset.stop);
      const distance = stop === 4 ? (1 - crossing) * 1.42 : Math.abs(p - stop) + crossing * 1.5;
      const opacity = ease(clamp((0.44 - distance) / 0.26));
      title.hidden = opacity === 0;
      title.style.opacity = String(opacity);
      title.style.transform = "translateY(" + (1 - opacity) * 14 + "px)";
    }
    lines.forEach((line, k) => line.style.setProperty("--fill", String(clamp(travel - k))));
    const index = Math.floor(travel + 0.28);
    if (index !== active) {
      active = index;
      enterEra.hidden = route[index] !== 4;
      skip.hidden = !enterEra.hidden;
      track.forEach((a, k) =>
        k === active ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current"),
      );
      const following = route[index + 1];
      const action = following === undefined ? label : stations[following].action;
      next.href = following === undefined ? "#" + target : "#" + stations[following].id;
      next.firstElementChild!.textContent = index === 0 && room === "about" ? "Przewiń" : action;
      next.setAttribute("aria-label", action);
    }
  }
  function queue() {
    if (!tick) tick = requestAnimationFrame(render);
  }
  function measure() {
    top = scrollY + walk.getBoundingClientRect().top;
    range = Math.max(1, walk.offsetHeight - stage.offsetHeight);
    stops = route.map((_, i) => top + (range * i) / (route.length - 1));
    if (renderer) renderer.resize();
    queue();
  }
  const obs = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) queue();
  });
  obs.observe(walk);
  addEventListener(
    "scroll",
    () => {
      if (visible && !reduce.matches) queue();
    },
    {passive: true, signal},
  );
  addEventListener("resize", measure, {signal});
  const resize = new ResizeObserver(measure);
  resize.observe(stage);
  let inPassage = false;
  function cancel() {
    if (inPassage) {
      inPassage = false;
      queue();
    }
    cancelAnimationFrame(frame);
    frame = 0;
  }
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"])
    addEventListener(type, cancel, {passive: true, signal});
  // Only a deliberate station selection initiates travel. Native input always wins.
  function travel(to: number) {
    cancel();
    const from = scrollY,
      start = performance.now(),
      duration = Math.min(2900, 670 + Math.abs(to - from) * 1.1);
    function advance(now: number) {
      const t = clamp((now - start) / duration);
      scrollTo(0, mix(from, to, ease(t)));
      if (t < 1) frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
  }
  // A forward masthead link follows the same path as scrolling. Paint without
  // moving the document so Back restores the visitor's actual scroll position.
  passages.set(walk, (destination, arrive) => {
    const end = route.findIndex((n) => n === rooms[destination].stops[0]);
    if (end < 1 || !renderer || !visible || Math.abs(scrollY - top) > 2) return false;
    cancel();
    inPassage = true;
    const start = performance.now();
    const duration = end === 1 ? 1150 : 1850;
    function step(now: number) {
      if (!inPassage) return;
      const t = clamp((now - start) / duration);
      paint(end * (0.6 * t + 0.4 * ease(t)));
      if (t < 1) frame = requestAnimationFrame(step);
      else {
        inPassage = false;
        arrive();
      }
    }
    frame = requestAnimationFrame(step);
    return true;
  });
  walk.addEventListener(
    "click",
    (event) => {
      if (!(event.target instanceof Element)) return;
      const a = event.target.closest('a[href^="#"]');
      if (!a || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const id = a.getAttribute("href") || "";
      if (id === "#" + target) {
        event.preventDefault();
        cancel();
        document.getElementById(target)!.focus({preventScroll: true});
        document.getElementById(target)!.scrollIntoView();
        return;
      }
      const i = track.findIndex((item) => item.getAttribute("href") === id);
      if (i >= 0 && root.classList.contains("walk")) {
        event.preventDefault();
        measure();
        travel(stops[i]);
      }
    },
    {signal},
  );

  function load(src: string) {
    const img = new Image();
    img.src = src;
    return img.decode().then(() => img);
  }
  function clear() {
    root.classList.remove("rendering", "paper-scenes");
    renderer?.dispose();
    renderer = null;
    active = -1;
  }
  function still() {
    clear();
    root.classList.remove("walk");
    if (arch) arch.hidden = true;
    enterEra.hidden = true;
    skip.hidden = false;
    next.href = "#" + target;
    for (const title of titles) {
      title.hidden = Number(title.dataset.stop) !== route[0];
      title.removeAttribute("style");
    }
    next.firstElementChild!.textContent = label;
    next.setAttribute("aria-label", label);
    stage.removeAttribute("style");
  }
  async function init() {
    const token = ++loadId;
    cancel();
    clear();
    if (motionOff || reduce.matches || innerHeight < 340 || innerWidth < 315) {
      still();
      return;
    }
    const mobile = portrait.matches;
    root.classList.add("walk");
    measure();
    try {
      const hall = load(mobile ? "/images/portrait.webp" : "/images/salon.webp");
      const images = await Promise.all([
        hall,
        load("/images/vitrine.webp"),
        load("/images/sapphire-detail.webp"),
        room === "jewellery"
          ? hall
          : load(mobile ? "/images/gem-salon-portrait.webp" : "/images/gem-salon.webp"),
      ]);
      if (token !== loadId || signal.aborted) return;
      renderer = createGallery(stage, canvas, images, mobile);
      measure();
      render();
      root.classList.add("rendering");
    } catch {
      if (token === loadId && !signal.aborted) {
        clear();
        root.classList.add("paper-scenes");
        measure();
      }
    }
  }
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      loadId++;
      clear();
      root.classList.add("paper-scenes");
      queue();
    },
    {signal},
  );
  canvas.addEventListener("webglcontextrestored", init, {signal});
  portrait.addEventListener("change", init, {signal});
  reduce.addEventListener("change", init, {signal});
  matchMedia("(max-height:339px), (max-width:314px)").addEventListener("change", init, {signal});

  const release = () => {
    cancel();
    cancelAnimationFrame(tick);
    tick = 0;
    loadId++;
    clear();
  };
  addEventListener("pagehide", release, {signal});
  addEventListener(
    "pageshow",
    (e) => {
      if (e.persisted) init();
    },
    {signal},
  );
  init();
  return () => {
    passages.delete(walk);
    events.abort();
    obs.disconnect();
    resize.disconnect();
    release();
    walk.classList.remove("walk");
  };
}
