import {Legal} from "@/components/legal";
import documents from "@/content/legal.pl.json";

const slug = "polityka-prywatnosci";
export const metadata = {title: documents[slug].title + " | CARAT&CO.", alternates: {canonical: "/" + slug}};
export default function Document() {
  return <Legal slug={slug}/>;
}
