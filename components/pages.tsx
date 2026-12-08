import {RoomArrival} from "./wing";
import {Action, Art, Heading, Steps} from "./editorial";
import SalonWalk from "./salon-walk";
import {NextRoom} from "./next-room";
import {EraOrnament} from "./ornaments";
import {pageFor} from "@/lib/content";

const tileSizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw";

export function About() {
  const page = pageFor("/o-nas");
  const {copy_pl: c, asset_ids: assets} = page;
  return (
    <>
      <SalonWalk>
        <Heading copy={c} accent="nie jest przypadkiem." />
      </SalonWalk>
      <div className="wrap inner about" id="filozofia" tabIndex={-1}>
        <section className="split">
          <Art id={assets[0]} inspection={c[4]} />
          <div className="prose">
            <p className="eyebrow">{c[3]}</p>
            <h2>{c[4]}</h2>
            <p>{c[5]}</p>
            <p>{c[6]}</p>
          </div>
        </section>
        <Steps items={c.slice(7, 16)} variant="pillars" />
        <Action page={page} text={c[16]} style="text" />
        <p className="disclosure">
          Wirtualna galeria jest wizualizacją artystyczną. Przedstawione klejnoty mają charakter ilustracyjny.
        </p>
      </div>
    </>
  );
}

export function Gemstones() {
  const page = pageFor("/kamienie-szlachetne");
  const c = page.copy_pl;
  const pieces = page.asset_ids.slice(1).map((id, i) => ({id, title: c[3 + i * 2]}));
  return (
    <>
      <SalonWalk room="gemstones" />
      <div className="wrap inner gemstones" id="kamienie" tabIndex={-1}>
        <Heading copy={c} accent="w kolorze." />
        <div className="gallery">
          {pieces.map(({id}, i) => (
            <section key={id}>
              <Art id={id} inspection={pieces} sizes={tileSizes} priority={i === 0} />
              <h2>{c[3 + i * 2]}</h2>
              <p>{c[4 + i * 2]}</p>
            </section>
          ))}
        </div>
        <section className="callout">
          <div>
            <h2>{c[9]}</h2>
            <p>{c[10]}</p>
          </div>
          <Action page={page} text={c[11]} />
        </section>
        <p className="caption">{c[12]}</p>
      </div>
      <NextRoom href="/high-jewellery" />
    </>
  );
}

export function Jewellery() {
  const page = pageFor("/high-jewellery");
  const c = page.copy_pl;
  const pieces = page.asset_ids.map((id, i) => ({id, title: c[3 + i]}));
  return (
    <>
      <SalonWalk room="jewellery" />
      <div className="wrap inner jewellery" id="bizuteria" tabIndex={-1}>
        <Heading copy={c} accent="poza modę." />
        <div className="gallery">
          {page.asset_ids.map((id, i) => (
            <section key={id}>
              <Art
                id={id}
                inspection={pieces}
                sizes={i === 0 ? "(min-width:1024px) 54vw, 100vw" : tileSizes}
                priority={i === 0}
              />
              <h2>{c[3 + i]}</h2>
            </section>
          ))}
        </div>
        <div className="callout">
          <p>{c[6]}</p>
          <Action page={page} text={c[7]} />
        </div>
        <p className="caption">{c[8]}</p>
      </div>
      <NextRoom href="/bizuteria-historyczna" />
    </>
  );
}

export function Historical() {
  const page = pageFor("/bizuteria-historyczna");
  const c = page.copy_pl;
  return (
    <>
      <RoomArrival href={page.route} />
      <div className="wrap inner historical" id="historia" tabIndex={-1}>
        <div className="split">
          <Heading copy={c} lead={false} accent="przetrwało epoki." />
          <Art id={page.asset_ids[0]} caption={c[5]} priority inspection={page.nav_pl} />
          <div className="prose">
            <p>{c[2]}</p>
            <p>{c[3]}</p>
            <Action page={page} text={c[4]} />
          </div>
        </div>
        <div className="gallery eras">
          {[6, 8, 10].map((i, k) => (
            <section key={c[i]}>
              <EraOrnament index={k} />
              <h2>{c[i]}</h2>
              <p>{c[i + 1]}</p>
            </section>
          ))}
        </div>
      </div>
      <NextRoom href="/aukcje" />
    </>
  );
}

export function Sell() {
  const page = pageFor("/sprzedaj-z-nami");
  const c = page.copy_pl;
  return (
    <>
      <RoomArrival href={page.route} />
      <section className="consign dark" id="sprzedaz" tabIndex={-1}>
        <div className="wrap">
          <Heading copy={c} accent="nowy rozdział." />
          <Action page={page} text={c[3]} style="light" />
        </div>
        <Art id={page.asset_ids[0]} priority inspection={page.nav_pl} />
      </section>
      <section className="wrap guide selling-guide">
        <h2 className="eyebrow">{c[4]}</h2>
        <Steps items={c.slice(5, 14)} />
        <p className="closing">{c[14]}</p>
      </section>
      <NextRoom href="/kupuj-z-nami" />
    </>
  );
}

export function Buy() {
  const page = pageFor("/kupuj-z-nami");
  const c = page.copy_pl;
  return (
    <>
      <RoomArrival href={page.route} />
      <div className="wrap inner buy" id="zakup" tabIndex={-1}>
        <div className="split">
          <div>
            <Heading copy={c} accent="które mają znaczenie." />
            <div className="actions">
              <Action page={page} text={c[3]} />
              <Action page={page} text={c[4]} style="text" />
            </div>
          </div>
          <Art id={page.asset_ids[0]} caption={c[5]} priority inspection={page.nav_pl} />
        </div>
        <section className="guide">
          <h2 className="eyebrow">{c[6]}</h2>
          <Steps items={c.slice(7, 16)} icons={["terms", "loupe", "paddle"]} />
          <p className="caption">{c[16]}</p>
        </section>
      </div>
      <NextRoom href="/ekspertyza" />
    </>
  );
}

export function Expertise() {
  const page = pageFor("/ekspertyza");
  const c = page.copy_pl;
  return (
    <>
      <RoomArrival href={page.route} />
      <section className="expertise dark" id="dokumentacja" tabIndex={-1}>
        <div className="wrap">
          <Heading copy={c} accent="od wiedzy." />
        </div>
        <Art id={page.asset_ids[0]} priority inspection={page.nav_pl} />
      </section>
      <div className="wrap guide expertise-guide">
        <p className="caption">{c[3]}</p>
        <Steps items={c.slice(4, 13)} variant="knowledge" icons={["stone", "pendant", "terms"]} />
        <div className="callout">
          <p>{c[13]}</p>
          <Action page={page} text={c[14]} />
        </div>
      </div>
      <NextRoom href="/kontakt" />
    </>
  );
}
