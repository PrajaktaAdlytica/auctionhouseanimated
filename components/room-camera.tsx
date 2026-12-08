"use client";

import {useLayoutEffect, useRef} from "react";
import Image from "next/image";
import {roomPhoto, setDistance, type WingRoom} from "@/lib/wing";

type CameraMode = "arrival" | "door" | "continuation";

export default function RoomCamera({place, mode}: {place: WingRoom; mode: CameraMode}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const camera = ref.current!;
    if (mode === "continuation") return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const off = new URLSearchParams(location.search).get("motion") === "off";
    const events = new AbortController();
    const {signal} = events;
    let frame = 0;
    let visible = true;
    const gate = camera.closest<HTMLElement>(".wing-door");
    function update() {
      frame = 0;
      if (!gate || !visible || off || reduced.matches) return;
      const y = gate.getBoundingClientRect().top;
      const height = camera.offsetHeight;
      const range = gate.offsetHeight - height;
      const approach = Math.min(1, Math.max(0, 1 - y / height));
      const walk = Math.min(1, Math.max(0, -y / Math.max(1, range)));
      setDistance(camera, 0.18 * approach + 0.82 * (walk * walk * (3 - 2 * walk)));
    }
    function schedule() {
      if (!frame && visible) frame = requestAnimationFrame(update);
    }
    function settle() {
      cancelAnimationFrame(frame);
      frame = 0;
      setDistance(camera, gate ? 0 : 1);
      if (gate) schedule();
    }
    let observer: IntersectionObserver | undefined;
    if (gate) {
      observer = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          if (visible) schedule();
        },
        {rootMargin: "50% 0px"},
      );
      observer.observe(gate);
      window.addEventListener("scroll", schedule, {passive: true, signal});
      window.addEventListener("resize", schedule, {signal});
      update();
    } else {
      const root = document.documentElement;
      const from = root.dataset.enterRoom === place.path ? Number(root.dataset.enterAt) : 1;
      if (!off && !reduced.matches && from < 1) {
        setDistance(camera, from);
        // Wait for the destination to be visible before walking through the arch.
        const begin = () => {
          if (signal.aborted || reduced.matches || camera.style.getPropertyValue("--pass") === "1") return;
          const duration = 1350 * Math.sqrt(1 - from);
          let start: number | undefined;
          function step(now: number) {
            start ??= now;
            const t = Math.min(1, (now - start) / duration);
            setDistance(camera, from + (1 - from) * t * t * (3 - 2 * t));
            if (t < 1) frame = requestAnimationFrame(step);
          }
          frame = requestAnimationFrame(step);
        };
        window.addEventListener("caratco:arrive", begin, {once: true, signal});
        for (const type of ["wheel", "touchstart", "keydown", "pointerdown"])
          window.addEventListener(type, settle, {once: true, passive: true, signal});
      }
    }
    reduced.addEventListener("change", settle, {signal});
    return () => {
      events.abort();
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [place.path, mode]);
  return (
    <div ref={ref} className={"room-camera camera-" + mode} aria-hidden="true">
      <div className="room-depth">
        <Image
          src={roomPhoto(place.image)}
          unoptimized
          alt=""
          width={1672}
          height={941}
          loading={mode === "door" ? "lazy" : "eager"}
          fetchPriority={mode === "arrival" ? "high" : "low"}
        />
      </div>
      <div className="arch-plane">
        <Image
          src="/images/wing-arch.webp"
          unoptimized
          alt=""
          width={1672}
          height={941}
          loading={mode === "door" ? "lazy" : "eager"}
        />
      </div>
    </div>
  );
}
