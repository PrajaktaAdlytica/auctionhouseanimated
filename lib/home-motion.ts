// The Next page and the standalone entrance studies share this controller.
export function mountHomeMotion() {
  const heroNode = document.querySelector<HTMLElement>("main > .hero");
  const sectionNode = document.querySelector<HTMLElement>("main > .specialties");
  const imageNode = heroNode?.querySelector<HTMLImageElement>("figure img");
  const frameNode = heroNode?.querySelector<HTMLElement>("figure");
  const footerNode = document.querySelector<HTMLElement>("footer .footer");
  const ruleNode = sectionNode?.querySelector<HTMLElement>(".eyebrow");
  if (!heroNode || !sectionNode || !imageNode || !frameNode || !footerNode || !ruleNode) return;
  const hero = heroNode, section = sectionNode, frame = frameNode, photograph = imageNode;
  const rule = ruleNode, footer = footerNode;
  const preview = hero.closest<HTMLElement>("#site");

  const cards = Array.from(section.querySelectorAll<HTMLAnchorElement>(".category"));
  const scenes = Array.from(document.querySelectorAll<HTMLElement>("[data-home-scene]"));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(any-hover: hover) and (any-pointer: fine)");
  const narrow = matchMedia("(max-width: 767px)");
  const events = new AbortController();
  const {signal} = events;
  const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = (v: number) => 1 - (1 - clamp(v)) ** 3;
  const still = () => reduce.matches || document.body.classList.contains("flat");

  // The lens is a progressive enhancement. Keep the original picture, alt
  // text, layout and every link in the server-rendered page.
  const control = document.createElement("button");
  control.type = "button";
  control.className = "inspect-ring";
  control.setAttribute("aria-label", "Lupa jubilerska");
  control.setAttribute("aria-pressed", "false");
  const symbol = document.createElement("span");
  symbol.setAttribute("aria-hidden", "true");
  control.append(symbol);
  const glass = document.createElement("div");
  glass.className = "loupe";
  glass.setAttribute("aria-hidden", "true");
  frame.append(glass);
  hero.append(control);

  let locked = false;
  let point: {x: number, y: number} | null = null;
  let raf = 0;
  let dirty = true;
  let oldSrc = "";
  const positions = new Map<HTMLElement, string>();
  // The design preview has a sticky entrance above the homepage. Return
  // to the masthead without replaying that entrance.
  if (preview) {
    const top = preview.querySelector<HTMLElement>("#poczatek");
    footer.querySelector(".return-top")?.addEventListener("click", event => {
      if (!top) return;
      event.preventDefault();
      const y = Math.ceil(scrollY + top.getBoundingClientRect().top);
      window.scrollTo({top:y, behavior:still() ? "instant" : "smooth"});
      top.focus({preventScroll:true});
    }, {signal});
  }
  function queue() {
    if (!raf) raf = requestAnimationFrame(render);
  }
  function onScroll() {
    if (preview?.inert) {
      if (point) closeLens();
      return;
    }
    if (!still()) { dirty = true; queue(); }
    if (!locked && point) closeLens();
  }
  function closeLens() {
    point = null;
    locked = false;
    control.setAttribute("aria-pressed", "false");
    glass.classList.remove("viewing");
  }
  function sample(event: PointerEvent | MouseEvent) {
    const rect = frame.getBoundingClientRect();
    return {x:clamp((event.clientX-rect.left)/rect.width), y:clamp((event.clientY-rect.top)/rect.height)};
  }
  function center() {
    return {x: narrow.matches ? .455 : .701, y:.435};
  }
  function drawLens() {
    if (!point || !photograph.naturalWidth || !photograph.naturalHeight) return;
    const windowBox = frame.getBoundingClientRect();
    const photoBox = photograph.getBoundingClientRect();
    const diameter = glass.offsetWidth;
    const x = point.x * windowBox.width, y = point.y * windowBox.height;
    const left = clamp(x - diameter/2, 3, windowBox.width - diameter - 3);
    const top = clamp(y - diameter/2, 3, windowBox.height - diameter - 3);
    // Map the pointer through object-fit:cover and through any scrolling
    // transform. The coordinates stay attached to the photographed facets.
    const scale = Math.max(photoBox.width/photograph.naturalWidth, photoBox.height/photograph.naturalHeight);
    const width = photograph.naturalWidth * scale, height = photograph.naturalHeight * scale;
    const ox = photoBox.left - windowBox.left + (photoBox.width - width) * .5;
    const oy = photoBox.top - windowBox.top + (photoBox.height - height) * (narrow.matches ? .45 : .5);
    const zoom = narrow.matches ? 1.95 : 1.72;
    const dx = clamp(diameter/2 - (x-ox)*zoom, diameter-width*zoom, 0);
    const dy = clamp(diameter/2 - (y-oy)*zoom, diameter-height*zoom, 0);
    const source = narrow.matches ? (photograph.currentSrc || photograph.src) : photograph.src;
    if (oldSrc !== source) {
      oldSrc = source;
      glass.style.backgroundImage = 'url("' + source + '")';
    }
    glass.style.backgroundSize = width*zoom + "px " + height*zoom + "px";
    glass.style.backgroundPosition = dx + "px " + dy + "px";
    glass.style.transform = "translate3d(" + left + "px," + top + "px,0)";
    glass.classList.add("viewing");
  }

  control.addEventListener("pointermove", event => {
    if (locked || event.pointerType !== "mouse" || !fine.matches || still() || event.buttons) return;
    point = event.target === symbol ? center() : sample(event);
    queue();
  }, {signal});
  control.addEventListener("pointerleave", () => { if (!locked) closeLens(); }, {signal});
  control.addEventListener("click", event => {
    if (locked) { closeLens(); return; }
    point = !event.detail || event.target === symbol ? center() : sample(event);
    locked = true;
    control.setAttribute("aria-pressed", "true");
    queue();
  }, {signal});
  control.addEventListener("blur", closeLens, {signal});
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && point) { closeLens(); return; }
    if (!point || !locked || event.target !== control) return;
    const arrow: Record<string, [number, number]> = {
      ArrowLeft:[-.032,0], ArrowRight:[.032,0], ArrowUp:[0,-.058], ArrowDown:[0,.058]
    };
    if (!Object.hasOwn(arrow, event.key)) return;
    event.preventDefault();
    const [dx,dy] = arrow[event.key];
    point = {x:clamp(point.x+dx, narrow.matches ? .08 : .54, .95), y:clamp(point.y+dy,.12,.82)};
    queue();
  }, {signal});
  photograph.addEventListener("load", queue, {signal});

  function update(node: HTMLElement, v: number) {
    const next = v.toFixed(4);
    if (next === positions.get(node)) return;
    positions.set(node, next);
    node.style.setProperty("--view", next);
  }
  function render() {
    raf = 0;
    if (dirty && !still()) {
      dirty = false;
      const h = document.documentElement.clientHeight;
      const art = frame.getBoundingClientRect();
      const label = rule.getBoundingClientRect();
      const foot = footer.getBoundingClientRect();
      const spreads = scenes.map(node => node.getBoundingClientRect());
      const rects = cards.map(card => card.getBoundingClientRect());
      const row = rects.length > 1 && Math.abs(rects[1].top - rects[0].top) < 1;
      // Only the visible part of a photograph participates in its reveal.
      // The measured boxes never move in response to their own progress.
      update(hero, clamp(-art.top/Math.max(art.height,1)));
      update(rule, easeOut((h-label.top)/Math.min(180,h*.24)));
      cards.forEach((card,i) => {
        const r = rects[i];
        const offset = row && r.top === rects[0].top ? i*Math.min(35,h*.045) : 0;
        const range = Math.min(350, h*.445, r.height*.88);
        const p = clamp((h-r.top-offset)/Math.max(range,1));
        update(card, p*p*(3-2*p));
      });
      scenes.forEach((node, i) => {
        const rect = spreads[i];
        const p = clamp((h - rect.top) / Math.min(h * .82, rect.height));
        update(node, p*p*(3-2*p));
      });
      update(footer, easeOut((h-foot.top)/Math.max(1,Math.min(foot.height,h*.48))));
    }
    if (point) drawLens();
  }
  function resize() {
    dirty = true;
    queue();
  }
  function preferences() {
    closeLens();
    for (const el of positions.keys()) el.style.removeProperty("--view");
    positions.clear();
    resize();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(hero);
  observer.observe(section);
  scenes.forEach(node => observer.observe(node));
  observer.observe(footer);
  addEventListener("scroll", onScroll, {passive:true,signal});
  addEventListener("resize", resize, {passive:true,signal});
  addEventListener("pageshow", resize, {signal});
  reduce.addEventListener("change", preferences, {signal});
  fine.addEventListener("change", preferences, {signal});
  narrow.addEventListener("change", preferences, {signal});
  render();
  return () => {
    events.abort();
    observer.disconnect();
    cancelAnimationFrame(raf);
    for (const el of positions.keys()) el.style.removeProperty("--view");
    control.remove();
    glass.remove();
  };
}
