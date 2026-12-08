// This controller is also compiled into the portable Grand Doors study.
export function mountGrandDoors(preview = false) {
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
  const entry = $(".entry"),
    pin = $(".pin"),
    gate = $("#gate"),
    site = $("#site");
  const room = $(".room"),
    canvas = $<HTMLCanvasElement>(".room canvas"),
    layer = $(".passage");
  const jewel = $(".stone"),
    picture = $<HTMLImageElement>("#site .hero img");
  const hero = $("#site .hero figure"),
    main = $("#tresc"),
    menu = $<HTMLDialogElement>("#menu");
  if (!entry || !hero || !picture) return;
  const events = new AbortController();
  const {signal} = events;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)"),
    tall = matchMedia("(max-aspect-ratio:1/1)");
  const staticView = () => reduce.matches || (preview && location.search.includes("still=1"));
  const clamp = (x: number) => Math.max(0, Math.min(x, 1));
  const mix = (a: number, b: number, x: number) => a + (b - a) * x;
  const ease = (a: number, b: number, v: number) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const css = (el: HTMLElement, key: string, value: string | number) =>
    el.style.setProperty("--" + key, String(value));
  const mat = (x: number, y: number, s: number, t = s) => "matrix(" + s + ",0,0," + t + "," + x + "," + y + ")";
  // Project five surfaces from the salon's measured vanishing point.
  // The casing and the gemstone are independently positioned in front of them.
  function projector(image: HTMLImageElement) {
    const context = canvas.getContext("webgl", {
      alpha: false,
      depth: false,
      antialias: false,
      powerPreference: "low-power",
      failIfMajorPerformanceCaveat: true,
    });
    if (!context) return null;
    const gl = context;
    const program = gl.createProgram()!;
    function compile(type: number, source: string) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader) ?? "Shader failed");
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    compile(
      gl.VERTEX_SHADER,
      `attribute vec2 xy;
      varying vec2 uv;
      void main(){uv=vec2(.5+.5*xy.x,.5-.5*xy.y);gl_Position=vec4(xy,0.,1.);}`,
    );
    compile(
      gl.FRAGMENT_SHADER,
      `precision highp float;
      varying vec2 uv;
      uniform vec2 size, vp, source, focus;
      uniform vec3 walls;
      uniform float depth;
      uniform sampler2D photo;
      void main(){
        vec2 ray=uv*size-focus;
        float tx=walls.x/max(abs(ray.x),.001);
        float ty=(ray.y<0.?walls.y:walls.z)/max(abs(ray.y),.001);
        float t=min(1.-depth,min(tx,ty));
        vec2 surface=vp+ray*(t/(depth+t));
        gl_FragColor=texture2D(photo,surface/source);
      }`,
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program) ?? "Program failed");
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const xy = gl.getAttribLocation(program, "xy");
    gl.enableVertexAttribArray(xy);
    gl.vertexAttribPointer(xy, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const dir of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, dir, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    const uni = (k: string) => gl.getUniformLocation(program, k);
    const focus = uni("focus"),
      depth = uni("depth");
    gl.uniform1i(uni("photo"), 0);
    gl.uniform2f(uni("source"), lens.width, lens.height);
    gl.uniform2f(uni("vp"), lens.x, lens.y);
    gl.uniform3f(uni("walls"), ...lens.walls);
    return {
      size() {
        const dpr = Math.min(devicePixelRatio, 1.75, Math.sqrt(2300000 / (W * H)));
        canvas.width = Math.ceil(W * dpr);
        canvas.height = Math.ceil(H * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uni("size"), W / fit, H / fit);
      },
      paint(x: number, y: number, z: number) {
        gl.uniform2f(focus, x / fit, y / fit);
        gl.uniform1f(depth, 1 - 1 / z);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose() {
        gl.deleteTexture(tex);
        gl.deleteProgram(program);
        gl.deleteBuffer(buffer);
      },
    };
  }
  let W: number, H: number, doorWidth: number, fit: number, range: number, kMax: number;
  let lens: {
    width: number;
    height: number;
    x: number;
    y: number;
    walls: [number, number, number];
    cw: number;
    ch: number;
    lift: number;
  };
  let end: {scale: number; ax: number; ay: number; cx: number; cy: number};
  let cam: ReturnType<typeof projector> = null,
    loadId = 0,
    armed = false;
  let current = -1,
    frame = 0,
    play = 0,
    stamp = 0;
  async function prepare() {
    const token = ++loadId;
    room.classList.remove("live");
    cam?.dispose();
    cam = null;
    // Small touch screens already have a matched perspective crop. Keep the same
    // scroll path and hinge geometry without starting a GPU context on first paint.
    if (staticView() || signal.aborted || (tall.matches && matchMedia("(pointer:coarse)").matches)) return;
    try {
      const img = new Image();
      img.src = tall.matches ? "/images/portrait.webp" : "/images/salon.webp";
      await img.decode();
      if (token !== loadId || signal.aborted) return;
      cam = projector(img);
      if (cam) {
        cam.size();
        render(progress(), true);
        room.classList.add("live");
      }
    } catch {
      cam = null;
      room.classList.remove("live");
    }
  }
  function measure() {
    if (signal.aborted) return;
    if (preview) document.body.classList.toggle("flat", staticView());
    if (!preview && staticView()) {
      entry.hidden = true;
      site.inert = false;
      current = 1;
      range = 0;
      return;
    }
    const closed = entry.hidden;
    if (closed) entry.hidden = false;
    W = entry.clientWidth;
    H = entry.clientHeight;
    if (!W || !H) {
      entry.hidden = closed;
      return;
    }
    const mobile = innerWidth < 768,
      portrait = tall.matches;
    // Keep the masthead reachable after rotating a device midway through a visit.
    const previousRange = range;
    range = staticView() ? H : $(".journey").offsetHeight - pin.offsetHeight;
    if (closed && previousRange && range > previousRange && scrollY < range && current === 1) {
      scrollTo(0, Math.ceil(range));
    }
    const gw = gate.offsetWidth,
      gh = gate.offsetHeight;
    doorWidth = gw;
    css(gate, "gw", gw + "px");
    css(gate, "gh", gh + "px");
    css(gate, "by", -gh * (portrait ? 0.21 : 0) + "px");
    css($(".left"), "bx", -gw * (portrait ? 0.199 : 0.293) + "px");
    css($(".right"), "bx", -gw * 0.5 + "px");
    lens = portrait
      ? {width: 941, height: 1672, x: 470, y: 782, walls: [207, 277, 209], cw: 113, ch: 120, lift: 13.5}
      : {width: 1672, height: 941, x: 835.5, y: 474, walls: [211, 247, 180], cw: 97, ch: 105, lift: 9.5};
    fit = Math.max(W / lens.width, H / lens.height);
    // Match the exact cover crop of the existing responsive hero, including
    // its 45% vertical focal point on a phone, regardless of browser zoom.
    const rect = hero.getBoundingClientRect(),
      origin = pin.getBoundingClientRect();
    const iw = mobile ? 1007 : 1876,
      ih = 838,
      scale = Math.max(rect.width / iw, rect.height / ih);
    const x = rect.left - origin.left + (rect.width - iw * scale) * 0.5;
    const y = rect.top - origin.top + (rect.height - ih * scale) * (mobile ? 0.45 : 0.5);
    const ax = mobile ? 510 : 1379,
      ay = 394;
    end = {scale, ax, ay, cx: x + ax * scale, cy: y + ay * scale};
    const src =
      picture.currentSrc || (mobile ? "/images/01-emerald-mobile-1007w.webp" : "/images/01-emerald-1876w.webp");
    if (jewel instanceof HTMLImageElement) {
      if (jewel.src !== src) jewel.src = src;
    } else {
      jewel.style.backgroundImage = 'url("' + src + '")';
    }
    kMax = Math.max((2.65 * W) / (lens.cw * fit), (2.95 * H) / (lens.ch * fit));
    cam?.size();
    entry.hidden = closed;
    render(progress(), true);
  }
  function view(p: number) {
    // The hinge rotates inwards while the eye approaches the fixed jamb.
    // The frame leaves the viewport under perspective, without a fade.
    const walk = 0.91 * ease(0.005, 0.495, p);
    const swing = ease(0.023, 0.373, p);
    gate.style.visibility = p > 0.5 ? "hidden" : "visible";
    if (p <= 0.5) {
      css(gate, "eye", doorWidth * 0.97 * (1 - walk) + "px");
      css(gate, "step", 1 / (1 - walk));
      css(gate, "swing", 89 * swing + "deg");
      css(gate, "signature", 1 - ease(0, 0.105, p));
      css(gate, "shade", swing);
    }
    // A single logarithmic dolly keeps the frame, gallery and stone moving
    // together. The face of the case passes the eye before the jewel does.
    const travel = Math.pow(ease(0.105, 0.995, p), 1.78);
    const z = Math.pow(kMax, travel);
    const cw = lens.cw * fit * z,
      ch = lens.ch * fit * z;
    const steer = ease(0.56, 0.91, p);
    const cx = mix(W * 0.5, end.cx, 0.58 * steer);
    const cy = mix(H * 0.5 + fit * lens.lift, end.cy, 0.72 * steer);
    const axisY = cy - lens.lift * fit * z;
    if (cw < 2 * W || ch < 2.35 * H) {
      if (cam) cam.paint(cx, axisY, z);
      else css(room, "wall", mat(cx - lens.x * fit * z, axisY - lens.y * fit * z, fit * z));
    }
    const l = cx - cw / 2,
      t = cy - ch / 2;
    css(layer, "frame", mat(l, t, cw / 702, ch / 723));
    const cut = [t + 0.104 * ch, W - l - 0.973 * cw, H - t - 0.95 * ch, l + 0.027 * cw];
    css(layer, "aperture", "inset(" + cut.map((n) => Math.max(0, n) + "px").join(" ") + ")");
    css(layer, "glass", 1 - ease(0.665, 0.85, p));
    const ratio = (cw * 0.835) / (850 * end.scale);
    const finish = ease(0.696, 0.858, p);
    const scale = end.scale * mix(ratio / Math.cbrt(1 + ratio ** 3), 1, finish);
    const aim = ease(0.535, 0.863, p);
    const x = mix(W * 0.5, end.cx, aim) - end.ax * scale;
    const y = mix(cy + 0.047 * ch * (1 - aim), end.cy, aim) - end.ay * scale;
    css(layer, "photo", mat(x, y, scale));
    css(layer, "shade-room", 1 - ease(0.09, 0.73, p));
    // As the glass passes out of shot, release the identical registered
    // picture to the page. Navigation and copy only arrive at this point.
    const release = ease(tall.matches ? 0.818 : 0.839, 1, p);
    entry.style.opacity = String(1 - release);
    if (release > 0) {
      css(site, "rise", 12 * (1 - release) + "px");
      css(site, "header-shift", -8 * (1 - release) + "px");
    }
  }
  function progress() {
    return staticView() ? 0 : scrollY >= range - 1 ? 1 : clamp(scrollY / Math.max(1, range));
  }
  function render(p: number, force = false) {
    if (!preview && staticView()) return;
    if (!force && current === p) return;
    current = p;
    const passed = p >= 1;
    if (force || entry.hidden !== passed) {
      entry.hidden = passed;
      entry.inert = passed;
      site.inert = !passed && !staticView();
    }
    if (passed) return;
    const titles = 1 - ease(0.008, 0.13, p);
    css(entry, "titles", titles);
    if (force || armed !== titles > 0.1) {
      armed = titles > 0.1;
      $(".wayfinding nav").inert = !armed;
      $("#enter").inert = !armed;
    }
    view(p);
  }
  function scrub(now: number) {
    frame = 0;
    const target = progress();
    const dt = Math.max(1, Math.min(50, now - stamp || 16.7));
    stamp = now;
    // Smooth coarse wheel ticks but never delay normal page scrolling.
    if (play || target === 1 || staticView() || Math.abs(target - current) < 0.00045) {
      render(target);
      return;
    }
    const chase = 1 - Math.exp(-dt / 48);
    render(mix(current, target, chase));
    frame = requestAnimationFrame(scrub);
  }
  function queue() {
    if (!preview && staticView()) return;
    if (!frame && !play && current !== progress()) {
      stamp = performance.now() - 10;
      frame = requestAnimationFrame(scrub);
    }
  }
  function cancel() {
    cancelAnimationFrame(play);
    play = 0;
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function reset() {
    cancel();
    if (menu.open) menu.close();
    scrollTo(0, 0);
    render(0, true);
  }
  function done() {
    cancel();
    scrollTo(0, Math.ceil(range));
    render(staticView() ? 0 : 1, true);
    main.focus({preventScroll: true});
  }
  function enter(replay = false) {
    if (replay) reset();
    else cancel();
    if (staticView()) {
      done();
      return;
    }
    const begin = performance.now(),
      from = clamp(current),
      duration = Math.max(160, (1 - from) * 4800);
    function go(t: number) {
      const u = clamp((t - begin) / duration);
      const p = mix(from, 1, u);
      if (u >= 1) {
        done();
        return;
      }
      scrollTo(0, p * range);
      render(p);
      play = requestAnimationFrame(go);
    }
    play = requestAnimationFrame(go);
  }
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    addEventListener(
      type,
      () => {
        if (play) {
          cancel();
          queue();
        }
      },
      {passive: true, signal},
    );
  }
  $("#skip").addEventListener("click", done, {signal});
  $("#enter").addEventListener("click", () => enter(), {signal});
  entry.addEventListener(
    "click",
    (e) => {
      if (e.target instanceof Element && !e.target.closest("a,button,nav")) enter();
    },
    {signal},
  );
  addEventListener(
    "keydown",
    (e) => {
      if (entry.hidden || staticView() || e.repeat) return;
      if (e.key === "Escape") {
        e.preventDefault();
        done();
      }
      if (e.key === "Enter" && e.target === document.body) {
        e.preventDefault();
        enter();
      }
    },
    {signal},
  );
  if (preview)
    addEventListener(
      "message",
      (e) => {
        if (e.source !== parent) return;
        if (e.data === "again") enter(true);
        if (e.data === "reset") reset();
      },
      {signal},
    );
  addEventListener("scroll", queue, {passive: true, signal});
  addEventListener("resize", measure, {signal});
  picture.addEventListener("load", measure, {signal});
  const reload = () => {
    cancel();
    measure();
    prepare();
  };
  tall.addEventListener("change", reload, {signal});
  reduce.addEventListener("change", reload, {signal});
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      loadId++;
      cam = null;
      room.classList.remove("live");
      render(progress(), true);
    },
    {signal},
  );
  canvas.addEventListener("webglcontextrestored", prepare, {signal});
  function dispose() {
    cancel();
    loadId++;
    cam?.dispose();
    cam = null;
  }
  addEventListener("pagehide", dispose, {signal});
  addEventListener(
    "pageshow",
    (e) => {
      if (e.persisted) reload();
    },
    {signal},
  );
  document.fonts.ready.then(measure);
  measure();
  prepare();
  return () => {
    events.abort();
    dispose();
    site.inert = false;
    site.style.removeProperty("--rise");
    site.style.removeProperty("--header-shift");
  };
}
