# CARAT&CO. Dom Aukcyjny

A Polish, ten-page auction house website in the Emerald Nocturne design direction. The English wordmark is a monochrome vector trace of the supplied artwork. The favicon uses its first letter. Navigation, controls, captions and form feedback are in Polish.

## Run locally

Use Node 24 and the committed npm lockfile.

```sh
npm ci
npm run dev
```

For a production-style local preview, run these commands in order.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The browser test starts a local build on 127.0.0.1:3421 and checks all ten routes at five sizes. Set SCREEN_DIR to retain screenshots. The preview delivery tests expect the form to be in validation-only mode.

## Homepage

The first direct visit opens Grand Doors. Scroll, select Otwórz drzwi, or use Pomiń or Escape to go directly to the emerald. Internal returns, links to anchors and reduced motion bypass the introduction. The salon and doors are concept illustrations. They do not depict verified premises.

Gallery A links to the three specialties. The burgundy catalogue spread reads the same published events as the auction page. With no confirmed event it links to the auction enquiry topic. The service guide reuses the Polish buyer, seller and appraisal copy, illustrations and destinations. Its native radio controls support touch and arrow keys. The final salon links to O nas.

## The salon and collections

Start at `/o-nas` or enter directly at `/kamienie-szlachetne` or `/high-jewellery`. Scroll or choose a station to move from the salon through the stones and necklace to the fan brooch in the Art Deco gallery. Wejdź do sali opens `/bizuteria-historyczna` at the same camera position. Pomiń spacer leads directly to the original Polish page content.

The next rooms follow the masthead order through the auction hall, consignment office, private viewing salon, gemmology workshop and reception. Use the side arrows to travel between them or the centre link to read the page. Scrolling below an article reveals the next room through the arch. Select it at any point to finish the approach. An enquiry link carrying a topic opens the form directly.

The art direction uses illustrative imagery, including generated interiors and jewellery. These images do not represent verified premises or items for sale. Reduced motion, keyboard controls, script-free reading links and a non-WebGL fallback are available.

From Kamienie szlachetne, follow Następna sala to High Jewellery, Biżuteria historyczna and Aukcje. Select a magnifier to open a photograph. While zoomed out, Left and Right move between photographs. Select the image or press Space while it has focus to magnify it. Use arrow keys, a pointer or a finger to examine details. Escape closes the viewer and returns focus to the original picture.

## Content and artwork

- Edit the Polish text and destination map in `content/pages.pl.json`. The array order follows the approved slides. Keep order and CTA labels consistent with the page templates. Re-run browser tests after changes.
- `content/manifest.json` retains the supplied image dimensions, Polish alt text and replacement notes. The new art direction uses the same generated emerald ring in two responsive crops, an ivory gallery of three clickable specialisms and dark service pages. Confirm the updated art direction and image rights before publishing. The locally bundled Phosphor icons are licensed in public/icons/LICENSE.txt. The site uses pre-encoded WebP sizes in `public/images`. For a replacement update the variants, native dimensions and alt text. Masters, the client archive and the slide deck stay outside the deployment.
- The existing images illustrate categories. Confirm image rights, obtain original high-resolution hero and editorial photography and replace the three concept stone crops and low-resolution ring and bracelet before release.
- Update `content/auctions.json` with owner-confirmed data only. A published record needs status, title, startsAt with Warsaw UTC offset, venue, description, image, alt, terms and topic set to aukcje. Put real photographs under /images/ and accessible PDFs under /catalogues/. The catalogue field is optional. Drafts and past events are excluded. The homepage and auction page revalidate at 60-second intervals.
- Add approved Polish paragraphs to both entries in `content/legal.pl.json`. The current texts describe the preview and direct visitors to the event information. Obtain the owner’s actual privacy notice, company contact details and auction terms for launch.

## Enquiries

Preview validation runs locally and makes no delivery request. The server fails closed without a privacy notice and complete server-side settings. The optional connector uses the Resend mail API and a Redis REST endpoint compatible with EVAL. Activate it only if approved by the owner. Choose separate Preview and Production senders and inboxes, configure the names in `.env.example` in Vercel and confirm test delivery. Other providers require changing `lib/mail.ts`.

The form validates five fields, uses a honeypot, checks origin, caps the body at 16 KiB and limits configured delivery to five requests per ten minutes using a hashed IP key. User text goes into a plain-text email. Success requires a provider response with a message identifier. Check both delivery and error recovery with test credentials before release.

## Review and release

This repository is the source for the auctionhouseanimated public Vercel review. The contact form checks data locally. Search indexing stays disabled until ALLOW_SEARCH_INDEXING=true is explicitly set on an approved production deployment. The review uses its Vercel address and does not require a DNS change.

Once authorised, configure only the domaukcyjny subdomain using the target displayed for this project. Verify DNS, TLS, the existing parent website and email. Check all routes, the canonical production URL, robots, sitemap and mail delivery on the approved revision. Record the working deployment ID and restore that deployment in Vercel if a release fails.

## Preview QA

The automated checks include axe at 1440 and 390 px, validation without mail delivery, gallery navigation, keyboard magnification, mobile navigation without JavaScript and the salon with reduced motion. See design-qa.md for the Emerald Nocturne review. Recheck the indexable production configuration after approval. Field metrics, screen-reader acceptance, owner review and real delivery remain pending.
