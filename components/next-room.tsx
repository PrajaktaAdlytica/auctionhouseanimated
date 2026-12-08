import {roomAt} from "@/lib/wing";
import {WingDoor} from "./wing";
import RoomLink from "./room-link";
import {Art} from "./editorial";
import {pageFor} from "@/lib/content";

export function NextRoom({href}: {href: string}) {
  const place = roomAt(href);
  if (place && place.image !== "history") return <WingDoor place={place} />;
  const next = pageFor(href);
  return (
    <nav className="next-room" aria-label="Dalsze zwiedzanie">
      <RoomLink href={href}>
        <Art id={next.asset_ids[0]} sizes="(min-width: 760px) 51vw, 100vw" />
        <div className="room-label">
          <span className="eyebrow">Następna sala</span>
          <span className="room-name">{next.nav_pl}</span>
          <span className="room-arrow">
            <span className="arrow" aria-hidden="true" />
          </span>
        </div>
      </RoomLink>
    </nav>
  );
}
