import {RoomArrival} from "@/components/wing";
import {NextRoom} from "@/components/next-room";
import Image from "next/image";
import Link from "next/link";
import {Action, Art, Heading} from "@/components/editorial";
import {metadataFor, pageFor} from "@/lib/content";
import {upcoming} from "@/lib/auctions";

const page = pageFor("/aukcje");
export const metadata = metadataFor(page);
export const revalidate = 60;

export default function Auctions() {
  const c = page.copy_pl;
  const sales = upcoming();
  return (
    <>
      <RoomArrival href={page.route} />
      <div className="wrap inner auctions" id="kalendarz" tabIndex={-1}>
        <Heading copy={c} accent="aukcje" />
        {sales.length === 0 && (
          <>
            <section className="auction-panel">
              <Art id={page.asset_ids[0]} priority inspection={c[7]} />
              <div className="prose">
                <p className="eyebrow">{c[3]}</p>
                <h2>{c[4]}</h2>
                <p>{c[5]}</p>
                <Action page={page} text={c[6]} />
              </div>
            </section>
            <p className="caption">{c[7]}</p>
          </>
        )}
        {sales.map((sale) => (
          <article key={sale.startsAt + sale.title} className="auction-panel">
            <figure>
              <Image src={sale.image} alt={sale.alt} fill sizes="(min-width: 900px) 50vw, 100vw" />
            </figure>
            <div className="prose">
              <h2>{sale.title}</h2>
              <time dateTime={sale.startsAt}>
                {new Date(sale.startsAt).toLocaleString("pl-PL", {
                  timeZone: "Europe/Warsaw",
                  dateStyle: "long",
                  timeStyle: "short",
                })}{" "}
                · {sale.venue}
              </time>
              <p>{sale.description}</p>
              <div className="actions">
                <Link href={sale.terms} className="action text">
                  Warunki aukcji
                </Link>
                {sale.catalogue && (
                  <a href={sale.catalogue} className="action text">
                    Pobierz katalog (PDF)
                  </a>
                )}
              </div>
              <Action page={page} text={c[6]} />
            </div>
          </article>
        ))}
        <section className="auction-links">
          <h2>{c[8]}</h2>
          <div className="actions">
            <Action page={page} text={c[9]} style="text" />
            <Action page={page} text={c[10]} style="text" />
          </div>
        </section>
      </div>
      <NextRoom href="/sprzedaj-z-nami" />
    </>
  );
}
