"use client";

import {Fragment, useLayoutEffect, useRef, type ReactNode} from "react";
import Image from "next/image";
import RoomCamera from "./room-camera";
import {wing} from "@/lib/wing";
import RoomLink from "./room-link";
import {mountSalon} from "@/lib/salon";
import {rooms, stations, type Room} from "@/lib/tour";

export default function SalonWalk({children, room = "about"}: {children?: ReactNode; room?: Room}) {
  const gallery = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (gallery.current) return mountSalon(gallery.current, room);
  }, [room]);
  const {stops, target, label} = rooms[room];
  const start = stops[0];
  const portrait = room === "about" ? "/images/portrait.webp" : "/images/gem-salon-portrait.webp";
  const poster = {about: "salon", gemstones: "gem-salon", jewellery: "vitrine"}[room];
  return (
    <section
      id="galeria"
      data-entry={room}
      aria-label="Wirtualna galeria"
      ref={gallery}
      style={{"--journey": (stops.length - 1) * 128 + "svh"} as React.CSSProperties}
    >
      <div className="salon">
        <div className="scenery" aria-hidden="true">
          <picture>
            {room !== "jewellery" && <source media="(max-aspect-ratio: 4/5)" srcSet={portrait} />}
            <Image
              unoptimized
              src={"/images/" + poster + ".webp"}
              alt=""
              width={1672}
              height={941}
              loading="eager"
              fetchPriority="high"
            />
          </picture>
          <div className="stones-view" />
          <div className="case-view" />
          <div className="gem-view" />
          <canvas />
        </div>
        <div className="art-deco-stop" aria-hidden="true" hidden>
          <RoomCamera place={wing[0]} mode="continuation" />
          <div className="passing-column" />
        </div>
        <div className="room-title" data-stop="4" hidden>
          <span className="eyebrow">IV · Galeria art déco</span>
          <RoomLink href={wing[0].path}>
            Biżuteria <em>historyczna</em>
            <span className="diagonal" aria-hidden="true" />
          </RoomLink>
        </div>
        {children && <div className="opening">{children}</div>}
        {room !== "jewellery" && (
          <div className="room-title" data-stop="1" hidden={start !== 1}>
            <span className="eyebrow">Sala II</span>
            <RoomLink href={room === "gemstones" ? "#kamienie" : "/kamienie-szlachetne#kamienie"}>
              Kamienie <em>szlachetne</em>
              <span className="diagonal" aria-hidden="true" />
            </RoomLink>
          </div>
        )}
        <div className="room-title" data-stop="3" hidden={start !== 3}>
          <span className="eyebrow">Sala III</span>
          <RoomLink href={room === "jewellery" ? "#bizuteria" : "/high-jewellery#bizuteria"}>
            High <em>Jewellery</em>
            <span className="diagonal" aria-hidden="true" />
          </RoomLink>
        </div>
        <div className="trail">
          <nav aria-label="Etapy spaceru">
            {stops.map((n, i) => (
              <Fragment key={n}>
                {i > 0 && <span className="distance" />}
                <a
                  href={i === 0 ? "#galeria" : "#" + stations[n].id}
                  aria-current={i === 0 ? "step" : undefined}
                >
                  {stations[n].name}
                </a>
              </Fragment>
            ))}
          </nav>
          <a className="skip-tour" href={"#" + target}>
            Pomiń spacer
          </a>
          <RoomLink className="enter-era" href={wing[0].path} hidden>
            Wejdź do sali
            <span className="arrow" aria-hidden="true" />
          </RoomLink>
          <a href={"#" + target} id="down" aria-label={label}>
            <span>{label}</span>
            <span aria-hidden="true" className="arrow" />
          </a>
        </div>
      </div>
      {stops.slice(1).map((n, i) => (
        <span
          key={n}
          className="station"
          aria-hidden="true"
          id={stations[n].id}
          style={{top: "calc(var(--journey) * " + (i + 1) / (stops.length - 1) + ")"}}
        />
      ))}
    </section>
  );
}
