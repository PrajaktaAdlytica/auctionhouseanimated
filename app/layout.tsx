import type {Metadata} from "next";
import Link from "@/components/room-link";
import Image from "next/image";
import {nav, pageFor, siteURL} from "@/lib/content";
import GrandDoors from "@/components/grand-doors";
import Navigation from "@/components/navigation";
import {HouseIcon, RouteIcon} from "@/components/house-icon";
import "@fontsource-variable/eb-garamond";
import "@fontsource-variable/eb-garamond/wght-italic.css";
import "@fontsource/lato/400.css";
import "@fontsource/lato/700.css";
import "./globals.css";
import "./nocturne.css";
import "./collections.css";
import "./house-details.css";
import "./grand-doors.css";
import "./rooms.css";
import "./wing.css";
import {ArchCutout} from "@/components/wing";

const contact = pageFor("/kontakt");
const services = ["/aukcje", "/sprzedaj-z-nami", "/kupuj-z-nami", "/ekspertyza"].map(pageFor);

export const metadata: Metadata = {
  metadataBase: new URL(siteURL),
  robots: process.env.VERCEL_ENV === "production" && process.env.ALLOW_SEARCH_INDEXING === "true" ? {index:true, follow:true} : {index:false,follow:false},
};

export default function Layout({children}: {children: React.ReactNode}) {
  return (
    <html lang="pl">
      <body>
        <ArchCutout/>
        <div className="journey"><div className="pin">
          <GrandDoors/>
          <div id="site">
            <a className="skip" href="#tresc">Przejdź do treści</a>
            <header className="header" id="poczatek" tabIndex={-1}>
              <Link className="logo" href="/" aria-label="CARAT&CO. Dom Aukcyjny – strona główna">
                <Image src="/wordmark.svg" alt="CARAT&CO. Auction House" width={232} height={56} unoptimized loading="eager" />
              </Link>
              <Navigation items={nav}/>
            </header>
            <main id="tresc" tabIndex={-1}>{children}</main>
            <footer>
              <div className="wrap footer">
                <div className="footer-main">
                  <Link className="footer-brand" href="/" aria-label="CARAT&CO. Dom Aukcyjny – strona główna">
                    <Image src="/wordmark.svg" alt="CARAT&CO. Auction House" width={206} height={50} unoptimized/>
                  </Link>
                  <div className="footer-services" role="group" aria-label="Aukcje i usługi">
                    {services.map(item => (
                      <Link key={item.route} href={item.route}>
                        <RouteIcon href={item.route}/><span>{item.nav_pl}</span>
                      </Link>
                    ))}
                  </div>
                  <div className="invitation">
                    <p>{contact.copy_pl[1].replace("\n", " ")}</p>
                    <Link href={contact.route}><HouseIcon name="mail"/>{contact.nav_pl}<span className="arrow" aria-hidden="true"/></Link>
                  </div>
                </div>
                <nav className="footer-legal" aria-label="Stopka">
                  <Link href="/polityka-prywatnosci"><HouseIcon name="privacy"/>Polityka prywatności</Link>
                  <Link href="/warunki-aukcji"><HouseIcon name="terms"/>Warunki aukcji</Link>
                  <a className="corporate" href="https://caratcoinvest.com/">caratcoinvest.com<HouseIcon name="external"/></a>
                  <a className="return-top" href="#poczatek" aria-label="Wróć na górę" title="Wróć na górę">
                    <HouseIcon name="up"/>
                  </a>
                </nav>
              </div>
            </footer>
          </div>
        </div></div>
      </body>
    </html>
  );
}
