import Image from "next/image";
import Link from "@/components/room-link";
import {Action, Art} from "@/components/editorial";
import {HouseIcon, RouteIcon} from "@/components/house-icon";
import {pageFor} from "@/lib/content";
import {upcoming} from "@/lib/auctions";

const auctions = pageFor("/aukcje");
const about = pageFor("/o-nas");
const buy = pageFor("/kupuj-z-nami");
const sell = pageFor("/sprzedaj-z-nami");
const expertise = pageFor("/ekspertyza");

export function AuctionSpread() {
  const [sale] = upcoming();
  const words = auctions.copy_pl;
  const [next, noun] = words[1].split(" ");
  return (
    <section className="sale-spread" aria-labelledby="auction-title" data-home-scene="">
      <div className="sale-art">
        {sale ? (
          <figure>
            <Image src={sale.image} alt={sale.alt} fill sizes="(min-width: 800px) 54vw, 100vw" />
          </figure>
        ) : (
          <Art id={auctions.asset_ids[0]} sizes="(min-width: 800px) 54vw, 100vw" caption={words[7]} />
        )}
      </div>
      <div className="sale-copy">
        <p className="eyebrow">
          <HouseIcon name="calendar" />
          {words[0]}
        </p>
        <h2 id="auction-title">
          {sale ? (
            sale.title
          ) : (
            <>
              {next} <em>{noun}</em>
            </>
          )}
        </h2>
        {sale && (
          <p className="sale-date">
            <time dateTime={sale.startsAt}>
              {new Date(sale.startsAt).toLocaleString("pl-PL", {
                timeZone: "Europe/Warsaw",
                dateStyle: "long",
                timeStyle: "short",
              })}
            </time>{" "}
            · {sale.venue}
          </p>
        )}
        <p className="sale-note">{sale ? sale.description : words[5]}</p>
        {sale ? (
          <Action page={buy} text={buy.copy_pl[3]} style="light" />
        ) : (
          <Action page={auctions} text={words[6]} style="light" />
        )}
      </div>
    </section>
  );
}

const visits = [
  {page: buy, action: auctions.copy_pl[9], caption: buy.copy_pl[5]},
  {page: sell, action: auctions.copy_pl[10], caption: undefined},
  {
    page: expertise,
    action: expertise.copy_pl[0].toLocaleLowerCase("pl").replace(/^e/, "E"),
    caption: expertise.copy_pl[3],
  },
];

export function CollectorServices() {
  return (
    <section className="collector" aria-labelledby="collector-title" data-home-scene="">
      <div className="collector-inner">
        <h2 className="eyebrow" id="collector-title">
          {sell.copy_pl[0]}
        </h2>
        <div className="service-choices" role="radiogroup" aria-labelledby="collector-title">
          {visits.map(({page}, i) => (
            <label key={page.route}>
              <input
                type="radio"
                name="service"
                value={page.id}
                aria-controls={"service-" + page.id}
                defaultChecked={i === 0}
              />
              <span>
                <RouteIcon href={page.route} />
                {page.nav_pl}
              </span>
            </label>
          ))}
        </div>
        {visits.map(({page, action, caption}) => {
          const [first, second] = page.copy_pl[1].split(page === expertise ? / (?=od wiedzy\.$)/ : "\n");
          return (
            <div className="service-view" id={"service-" + page.id} key={page.route}>
              <div className="service-text">
                <h3>
                  {first}
                  {second && <em> {second}</em>}
                </h3>
                <p>{page.copy_pl[2]}</p>
                <Link href={page.route} className="house-link">
                  {action.replace(/\s*→$/, "")}
                  <span className="arrow" aria-hidden="true" />
                </Link>
              </div>
              <Art id={page.asset_ids[0]} sizes="(min-width: 800px) 42vw, 100vw" caption={caption} />
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function HousePortrait() {
  const words = about.copy_pl;
  const [first, ...rest] = words[1].split(" ");
  return (
    <section className="house-portrait" aria-labelledby="house-title" data-home-scene="">
      <div className="salon-view" aria-hidden="true" />
      <div className="portrait-text">
        <div className="crest" aria-hidden="true">
          <HouseIcon name="house" />
        </div>
        <h2 id="house-title">
          {first} <em>{rest.join(" ")}</em>
        </h2>
        <Link className="house-link" href={about.route}>
          {about.nav_pl}
          <span className="arrow" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
