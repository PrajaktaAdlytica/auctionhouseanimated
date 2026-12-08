import RoomLink from "./room-link";
import Viewer from "./viewer";
import {actionMark, HouseIcon, type Mark} from "@/components/house-icon";
import {photo, type PageCopy} from "@/lib/content";

export type Artwork = {id: string; title: string};
type ArtProps = {
  inspection?: Artwork[] | string;
  id: string;
  mobile?: string;
  sizes?: string;
  priority?: boolean | "eager";
  caption?: string;
  className?: string;
};

export function Art({
  id,
  mobile,
  inspection,
  sizes = "(min-width: 900px) 48vw, 100vw",
  priority,
  caption,
  className = "",
}: ArtProps) {
  const image = photo(id);
  const portrait = mobile && photo(mobile);
  const picture = (
    <picture>
      {portrait && (
        <source
          media="(max-width: 767px)"
          srcSet={portrait.srcSet}
          sizes="100vw"
          width={portrait.width}
          height={portrait.height}
        />
      )}
      {/* Source files are already optimized at every supplied native width. */}
      <img
        {...image}
        alt={image.alt}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority === true ? "high" : "auto"}
      />
    </picture>
  );
  const group = typeof inspection === "string" ? [{id, title: inspection}] : inspection;
  const items = group?.map((work) => {
    const {src, width, height, alt} = photo(work.id);
    return {src, width, height, alt, title: work.title};
  });
  return (
    <figure className={className}>
      {group && items ? (
        <Viewer items={items} initial={group.findIndex((work) => work.id === id)}>
          {picture}
        </Viewer>
      ) : (
        picture
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export function Action({
  page,
  text,
  style = "solid",
  card,
}: {
  page: PageCopy;
  text: string;
  style?: "solid" | "outline" | "light" | "text";
  card?: number;
}) {
  const title = text.replace(/\s*→\s*$/, "");
  const key = card ? title + " (card " + card + ")" : title;
  const routes: Record<string, string | undefined> = page.cta_routes;
  const href = routes[key];
  if (!href) throw new Error("Missing link: " + key);
  return (
    <RoomLink className={"action " + style} href={href}>
      <HouseIcon name={actionMark(href)} />
      {title}
      {style !== "outline" && <span className="arrow" aria-hidden="true" />}
    </RoomLink>
  );
}

export function Heading({copy, lead = true, accent}: {copy: string[]; lead?: boolean; accent?: string}) {
  const title = copy[1];
  return (
    <div className="heading">
      <p className="eyebrow">{copy[0]}</p>
      <h1>
        {accent && title.endsWith(accent) ? (
          <>
            {title.slice(0, -accent.length)}
            <em>{accent}</em>
          </>
        ) : (
          title
        )}
      </h1>
      {lead && <p className="intro">{copy[2]}</p>}
    </div>
  );
}

export function Steps({items, variant = "", icons}: {items: string[]; variant?: string; icons?: Mark[]}) {
  return (
    <ol className={"steps " + variant}>
      {[0, 3, 6].map((i) => (
        <li key={items[i]}>
          {icons && <HouseIcon name={icons[i / 3]} />}
          <div className="step-heading">
            <span aria-hidden="true">{items[i]}</span>
            <h2>{items[i + 1]}</h2>
          </div>
          <p>{items[i + 2]}</p>
        </li>
      ))}
    </ol>
  );
}
