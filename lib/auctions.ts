import {z} from "zod";
import entries from "@/content/auctions.json";

const localFile = z.string().regex(/^\/(?:images|catalogues)\/[a-z0-9_-]+\.[a-z0-9]+$/i);
const sale = z.object({
  status: z.literal("published"),
  title: z.string().min(1),
  startsAt: z.iso.datetime({offset:true}).regex(/\+0[12]:00$/),
  venue: z.string().min(1),
  description: z.string().min(1),
  image: localFile, alt: z.string().min(1),
  catalogue: localFile.regex(/\.pdf$/i).optional(),
  terms: z.union([z.literal("/warunki-aukcji"),localFile.regex(/\.pdf$/i)]),
  topic: z.literal("aukcje"),
});

export function upcoming(records: unknown[] = entries, now = Date.now()) {
  return records.filter(item => (item as {status?:string})?.status === "published")
    .map(item => sale.parse(item))
    .filter(item => Date.parse(item.startsAt) > now)
    .sort((a,b) => Date.parse(a.startsAt)-Date.parse(b.startsAt));
}
