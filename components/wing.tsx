import {pageFor} from "@/lib/content";
import {roomAt, wing, type WingRoom} from "@/lib/wing";
import RoomCamera from "./room-camera";
import RoomLink from "./room-link";

// Measured on the 1672 x 941 arch photograph. One cutout is shared by all the doors.
export function ArchCutout() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="arch-cutout">
      <defs>
        <clipPath id="house-arch" clipPathUnits="objectBoundingBox">
          <path
            clipRule="evenodd"
            d="M0 0H1V1H0Z M.3406 .91V.337C.3406 .206 .414 .104 .4986 .104C.585 .104 .6565 .206 .6565 .337V.91Z"
          />
        </clipPath>
      </defs>
    </svg>
  );
}

export function RoomName({place}: {place: WingRoom}) {
  const words = pageFor(place.path).nav_pl.split(" ");
  const last = words.length > 1 ? words.pop() : null;
  return (
    <span className="wing-name">
      {words.join(" ")}
      {last && (
        <>
          {" "}
          <em>{last}</em>
        </>
      )}
    </span>
  );
}

export function RoomArrival({href}: {href: string}) {
  const place = roomAt(href)!;
  const i = wing.indexOf(place);
  const previous = i === 0 ? "/high-jewellery" : wing[i - 1].path;
  const next = wing[i + 1];
  return (
    <section className="wing-arrival" data-room={place.path} aria-label={place.room}>
      <RoomCamera place={place} mode="arrival" />
      <div className="wing-inscription">
        <span className="wing-id">
          {place.number} · {place.room}
        </span>
        <a href={"#" + place.target}>
          <RoomName place={place} />
        </a>
      </div>
      <nav className="wing-directions" aria-label="Zwiedzanie domu aukcyjnego">
        <RoomLink
          className="wing-back"
          href={previous}
          aria-label={"Poprzednia sala – " + pageFor(previous).nav_pl}
        >
          <span className="arrow" aria-hidden="true" />
          <span>{pageFor(previous).nav_pl}</span>
        </RoomLink>
        <a href={"#" + place.target} className="wing-inspect">
          {place.action}
          <span className="arrow" aria-hidden="true" />
        </a>
        {next ? (
          <RoomLink
            className="wing-forward"
            href={next.path}
            aria-label={"Następna sala – " + pageFor(next.path).nav_pl}
          >
            <span>{pageFor(next.path).nav_pl}</span>
            <span className="arrow" aria-hidden="true" />
          </RoomLink>
        ) : (
          <RoomLink className="wing-forward" href="/" aria-label="Strona główna">
            <span>Strona główna</span>
            <span className="arrow" aria-hidden="true" />
          </RoomLink>
        )}
      </nav>
    </section>
  );
}

export function WingDoor({place}: {place: WingRoom}) {
  return (
    <nav className="next-room wing-door" aria-label="Dalsze zwiedzanie">
      <RoomLink href={place.path} aria-label={"Następna sala – " + pageFor(place.path).nav_pl}>
        <RoomCamera place={place} mode="door" />
        <span className="wing-inscription">
          <span className="wing-id">Następna sala · {place.number}</span>
          <RoomName place={place} />
          <span className="walk-on">
            Wejdź do sali <span className="arrow" aria-hidden="true" />
          </span>
        </span>
      </RoomLink>
    </nav>
  );
}
