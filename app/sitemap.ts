import {pages,siteURL} from "@/lib/content";
export default function sitemap() {
  return [...pages.map(p=>p.route),"/polityka-prywatnosci","/warunki-aukcji"].map(route=>({url:siteURL+route}));
}
