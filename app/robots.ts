import {siteURL} from "@/lib/content";
export default function robots() {
  if (process.env.VERCEL_ENV !== "production" || process.env.ALLOW_SEARCH_INDEXING !== "true") return {rules: {userAgent:"*", disallow:"/"}};
  return {rules:{userAgent:"*",allow:"/",disallow:"/api/"},sitemap:siteURL+"/sitemap.xml"};
}
