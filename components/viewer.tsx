"use client";

import {useRef, useState, type ReactNode, type KeyboardEvent, type PointerEvent} from "react";
import Image from "next/image";
import {HouseIcon} from "./house-icon";

export type Exhibit = {src: string; width: number; height: number; alt: string; title: string};

export default function Viewer({
  items,
  initial,
  children,
}: {
  items: Exhibit[];
  initial: number;
  children: ReactNode;
}) {
  const touchStart = useRef<{x: number; y: number} | null>(null);
  const dragged = useRef(false);
  const panel = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState([50, 50]);
  const index = selected ?? initial,
    item = items[index];
  const hasMore = items.length > 1;
  function switchTo(step: number) {
    setSelected((index + items.length + step) % items.length);
    setZoom(false);
    setOrigin([50, 50]);
  }
  function arrows(event: KeyboardEvent<HTMLDialogElement>) {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    if (!zoom && (!hasMore || ["ArrowUp", "ArrowDown"].includes(event.key))) return;
    event.preventDefault();
    const dx = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    const dy = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    if (zoom)
      setOrigin(([x, y]) => [Math.max(0, Math.min(100, x + dx * 12)), Math.max(0, Math.min(100, y + dy * 12))]);
    else switchTo(dx);
  }
  function point(e: PointerEvent<HTMLButtonElement>) {
    if (!zoom) return;
    if (e.pointerType !== "mouse") {
      const start = touchStart.current;
      if (!start || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < 5) return;
      dragged.current = true;
    }
    const box = e.currentTarget.getBoundingClientRect();
    setOrigin([((e.clientX - box.left) / box.width) * 100, ((e.clientY - box.top) / box.height) * 100]);
  }
  return (
    <>
      <a
        className="exhibit"
        href={items[initial].src}
        aria-label={"Powiększ zdjęcie – " + items[initial].title}
        aria-haspopup="dialog"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !panel.current) return;
          event.preventDefault();
          setSelected(initial);
          panel.current.showModal();
        }}
      >
        {children}
        <span className="lens-button">
          <HouseIcon name="loupe" />
        </span>
      </a>
      <dialog
        ref={panel}
        className="inspection"
        aria-label="Podgląd zdjęcia"
        onKeyDown={arrows}
        onClose={() => {
          setSelected(null);
          setZoom(false);
          setOrigin([50, 50]);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) panel.current?.close();
        }}
      >
        <button
          type="button"
          className="dismiss"
          aria-label="Zamknij podgląd"
          onClick={() => panel.current?.close()}
        >
          <span className="close-icon" />
        </button>
        {selected !== null && (
          <>
            <button
              type="button"
              className="inspection-image"
              aria-label="Powiększenie"
              aria-pressed={zoom}
              onPointerDown={(event) => {
                dragged.current = false;
                if (!zoom || event.pointerType === "mouse") return;
                touchStart.current = {x: event.clientX, y: event.clientY};
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={point}
              onLostPointerCapture={() => {
                touchStart.current = null;
              }}
              onClick={(e) => {
                if (dragged.current && e.detail) {
                  dragged.current = false;
                  return;
                }
                if (!zoom && e.detail) {
                  const r = e.currentTarget.getBoundingClientRect();
                  setOrigin([((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]);
                } else setOrigin([50, 50]);
                setZoom((v) => !v);
              }}
            >
              <Image
                unoptimized
                key={item.src}
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                loading="eager"
                style={{
                  transformOrigin: origin.join("% ") + "%",
                  maxWidth: Math.round(item.width * 1.32) + "px",
                }}
              />
            </button>
            <div className="inspection-bar">
              {hasMore && (
                <button
                  type="button"
                  aria-label="Poprzednie zdjęcie"
                  className="previous"
                  onClick={() => switchTo(-1)}
                >
                  <span className="arrow" />
                </button>
              )}
              <div aria-live="polite" aria-atomic="true">
                <p className="viewer-title">{item.title}</p>
                {hasMore && (
                  <span className="viewer-index">
                    0{index + 1} / 0{items.length}
                  </span>
                )}
              </div>
              {hasMore && (
                <button type="button" aria-label="Następne zdjęcie" onClick={() => switchTo(1)}>
                  <span className="arrow" />
                </button>
              )}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
