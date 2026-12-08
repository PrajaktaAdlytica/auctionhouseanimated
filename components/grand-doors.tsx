"use client";

import {useLayoutEffect, useRef} from "react";
import Image from "next/image";
import Link from "next/link";
import {useSelectedLayoutSegment} from "next/navigation";
import {HouseIcon} from "@/components/house-icon";
import {mountGrandDoors} from "@/lib/grand-doors";

export default function GrandDoors() {
  // Vercel can prerender the root as /index. Use the route tree so the
  // server and the browser agree on the entrance before hydration.
  const isHome = useSelectedLayoutSegment() === null;
  const entrance = useRef<HTMLElement>(null);
  const arrivedFromInside = useRef(false);

  useLayoutEffect(() => {
    if (!isHome) {
      arrivedFromInside.current = true;
      return;
    }
    const scene = entrance.current;
    if (!scene) return;
    // A direct link to page content or a return from a collection skips the prologue.
    if (arrivedFromInside.current || location.hash) {
      scene.dataset.bypass = "";
      return;
    }
    return mountGrandDoors();
  }, [isHome]);

  if (!isHome) return null;
  return (
    <section ref={entrance} className="entry" aria-label="Wejście do domu aukcyjnego">
      <div className="theatre" aria-hidden="true">
        <div className="passage">
          <div className="room">
            <div className="wall" />
            <canvas />
          </div>
          <div className="case">
            <div className="lining-box">
              {/* The controller registers this copy with the exact responsive hero source. */}
              <div className="stone" />
              <div className="glazing" />
            </div>
          </div>
          <div className="falloff" />
        </div>
        <div id="gate">
          <div className="surround" />
          <div className="leaf left" />
          <div className="leaf right" />
          <div className="threshold" />
          <div className="gold-brand">
            <Image
              className="mark"
              src="/wordmark.svg"
              width={232}
              height={56}
              unoptimized
              alt=""
              loading="eager"
            />
          </div>
        </div>
      </div>
      <div className="wayfinding">
        <nav aria-label="Szybki dostęp">
          <Link href="/aukcje">
            <HouseIcon name="calendar" />
            Nadchodzące aukcje
          </Link>
          <i aria-hidden="true" />
          <Link href="/sprzedaj-z-nami">
            <HouseIcon name="case" />
            Zgłoś przedmiot
          </Link>
        </nav>
        <button type="button" id="skip">
          Pomiń <span className="arrow" aria-hidden="true" />
        </button>
      </div>
      <button type="button" id="enter">
        <span>Otwórz drzwi</span>
        <svg width="20" height="32" viewBox="0 0 20 32" fill="none" aria-hidden="true">
          <path d="M10 1v28m-7-7 7 7 7-7" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>
    </section>
  );
}
