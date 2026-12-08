import Link from "@/components/room-link";
import {AuctionSpread, CollectorServices, HousePortrait} from "@/components/home-sections";
import HomeMotion from "@/components/home-motion";
import "./home-motion.css";
import "./home-sections.css";
import {Action, Art} from "@/components/editorial";
import {metadataFor, pageFor} from "@/lib/content";

const page = pageFor("/");
export const metadata = metadataFor(page);
export const revalidate = 60;
const categories = ["/kamienie-szlachetne", "/high-jewellery", "/bizuteria-historyczna"].map(pageFor);

export default function Home() {
  const copy = page.copy_pl;
  const [first, second] = copy[1].split("\n");
  return (
    <>
      <link rel="preload" as="image" href="/images/doors-mobile-828w.webp" fetchPriority="high"
        media="(max-width: 500px) and (max-aspect-ratio: 1/1) and (prefers-reduced-motion: no-preference) and (scripting: enabled)"/>
      <link rel="preload" as="image" href="/images/doors-p.webp" fetchPriority="high"
        media="(width > 500px) and (max-aspect-ratio: 1/1) and (prefers-reduced-motion: no-preference) and (scripting: enabled)"/>
      <link rel="preload" as="image" href="/images/doors.webp" fetchPriority="high"
        media="(aspect-ratio > 1/1) and (prefers-reduced-motion: no-preference) and (scripting: enabled)"/>
      <HomeMotion/>
      <section className="hero dark">
        <Art id={page.asset_ids[0]} mobile={page.asset_ids[1]} sizes="100vw" priority="eager"/>
        <div className="wrap hero-content">
          <p className="sr-only">{copy[0]}</p>
          <h1>{first}{" "}<em>{second}</em></h1>
          <p className="intro">{copy[2]}</p>
          <div className="actions">
            <Action page={page} text={copy[3]} style="light"/>
            <Action page={page} text={copy[4]} style="outline"/>
          </div>
        </div>
      </section>
      <section className="wrap specialties" aria-labelledby="specialties">
        <h2 id="specialties" className="eyebrow">{copy[5]}</h2>
        <Action page={page} text={copy[6]} style="text"/>
        <div className="gallery">
          {categories.map((item, i) => {
            const [name, summary] = copy.slice(7 + 3*i, 9 + 3*i);
            const sizes = i === 2 ? "(min-width: 1024px) 31vw, (min-width: 640px) 58vw, 100vw" : "(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw";
            return (
              <Link key={item.route} href={item.route} className="category"
                aria-labelledby={"category-" + item.id} aria-describedby={"description-" + item.id}>
                <div className="category-photo">
                  <Art id={item.asset_ids[0]} sizes={sizes}/>
                  <span className="category-hint">{copy[9 + 3*i].replace(/\s*→$/, "")}<span className="arrow" aria-hidden="true"/></span>
                </div>
                <div className="category-copy">
                  <h3 id={"category-" + item.id}>{name}</h3>
                  <p id={"description-" + item.id}>{summary}</p>
                  <span className="diagonal" aria-hidden="true"/>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      <AuctionSpread/>
      <CollectorServices/>
      <HousePortrait/>
    </>
  );
}
