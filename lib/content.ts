import type { Metadata } from "next";
import content from "@/content/pages.pl.json";
import manifest from "@/content/manifest.json";

export const siteURL = "https://domaukcyjny.caratcoinvest.com";
export const pages = content.pages;
export const nav = content.nav;
export type PageCopy = (typeof pages)[number];

export function pageFor(route: string) {
  const page = pages.find((item) => item.route === route);
  if (!page) throw new Error("Unknown route: " + route);
  return page;
}

export function photo(id: string) {
  const image = manifest.find((item) => item.id === id);
  if (!image) throw new Error("Unknown image: " + id);
  const files = image.variants.map((file) => ({
    ...file, url: file.path.replace("assets/web/", "/images/"),
  }));
  return {
    src: files[files.length - 1].url,
    srcSet: files.map((v) => v.url + " " + v.width + "w").join(", "),
    width: image.width, height: image.height, alt: image.alt_pl,
  };
}

export function metadataFor(page: PageCopy): Metadata {
  const title = page.route === "/" ? "CARAT&CO. Dom Aukcyjny" : page.nav_pl + " | CARAT&CO. Dom Aukcyjny";
  const description = page.copy_pl[2].replaceAll("\n", " ");
  const image = photo(page.asset_ids[0]);
  return {
    title, description, alternates: { canonical: page.route },
    openGraph: {
      title, description, locale: "pl_PL", type: "website", url: page.route,
      images: [{url: image.src, width: image.width, height: image.height, alt: image.alt}],
    },
  };
}
