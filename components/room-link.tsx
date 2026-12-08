"use client";

import Link from "next/link";
import {useRouter} from "next/navigation";
import {useRef, type ComponentProps} from "react";
import {entrances, passages} from "@/lib/tour";
import {roomAt} from "@/lib/wing";

type Props = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {href: string};

// A menu link starts just outside the arch. A door that is already in view
// resumes from the visitor's exact position on the incoming page.
function departure(link: HTMLAnchorElement | null) {
  const camera = link?.querySelector<HTMLElement>(".room-camera");
  if (camera) return Number(camera.style.getPropertyValue("--pass"));
  if (link?.closest('.room-title[data-stop="4"],.enter-era')) return 1;
  return 0;
}

export default function RoomLink({href, ...props}: Props) {
  const router = useRouter();
  const link = useRef<HTMLAnchorElement>(null);
  return (
    <Link
      {...props}
      ref={link}
      href={href}
      onNavigate={(event) => {
        const [path, anchor] = href.split("#");
        const destination = entrances[path];
        const place = roomAt(path);
        const origin = document.querySelector<HTMLElement>("#galeria.walk");
        const previous = document.querySelector<HTMLElement>(".wing-arrival");
        if (
          (!place && !destination) ||
          (!place && !origin && !previous) ||
          location.pathname === path ||
          matchMedia("(prefers-reduced-motion: reduce)").matches ||
          new URLSearchParams(location.search).get("motion") === "off"
        )
          return;
        event.preventDefault();
        function enter(matched: boolean) {
          const root = document.documentElement;
          const from = departure(link.current);
          if (place && !anchor) {
            root.dataset.enterRoom = place.path;
            root.dataset.enterAt = String(from);
          }
          root.dataset.passage = matched || from > 0.8 ? "matched" : place ? "door" : "crossing";
          const navigate = () =>
            new Promise<void>((resolve) => {
              const observer = new MutationObserver(check);
              const timeout = window.setTimeout(done, 1400);
              function done() {
                observer.disconnect();
                clearTimeout(timeout);
                resolve();
              }
              function check() {
                const scene = document.querySelector<HTMLElement>(
                  place
                    ? '.wing-arrival[data-room="' + place.path + '"]'
                    : '#galeria[data-entry="' + destination + '"]',
                );
                if (!scene) return;
                if (anchor) {
                  const target = document.getElementById(anchor);
                  if (!target) return;
                  target.focus({preventScroll: true});
                  target.scrollIntoView({behavior: "instant"});
                } else {
                  if (scene.classList.contains("walk") && !scene.matches(".rendering,.paper-scenes")) return;
                  window.scrollTo({top: 0, behavior: "instant"});
                }
                observer.disconnect();
                const images = Array.from(scene.querySelectorAll("img"));
                void Promise.allSettled(images.map((image) => image.decode())).then(done);
              }
              observer.observe(document.querySelector("main")!, {
                childList: true,
                attributes: true,
                subtree: true,
                attributeFilter: ["class", "data-entry", "data-room"],
              });
              router.push(href);
            });
          function arrive() {
            if (place) window.dispatchEvent(new Event("caratco:arrive"));
            delete root.dataset.enterRoom;
            delete root.dataset.enterAt;
            delete root.dataset.passage;
          }
          if (document.startViewTransition) {
            const transition = document.startViewTransition(navigate);
            void transition.finished.then(arrive, arrive);
          } else void navigate().then(arrive, arrive);
        }
        if (!anchor && destination && origin && passages.get(origin)?.(destination, () => enter(true))) return;
        enter(false);
      }}
    />
  );
}
