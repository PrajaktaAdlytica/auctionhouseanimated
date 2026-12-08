# CARAT&CO. website review

## Full site

The Emerald Nocturne branch covers the ten Polish routes, the two supporting legal routes and a recovery page for unknown URLs. All ten Polish copy arrays match the developer handoff. The contact action is labelled Sprawdź formularz in review mode because delivery is disabled.

The homepage pairs the Grand Doors entrance with the emerald hero, Gallery A, the auction calendar, the three service paths and the salon. The additional motion, dark header treatments, jewellery inspection controls, period ornaments and room links expand on the original slide layouts. No auction lots, dates, premises or expert credentials have been represented as verified.

### Verification on the local production build

- Lint, TypeScript, the Next.js build, 3 unit tests and 30 Playwright tests passed.
- All 10 routes loaded and passed image, destination and width checks at 1440, 1024, 768, 390 and 320 CSS pixels. Selected axe checks reported no violations at 1440 and 390 px. The tests also checked the entrance and the open viewer.
- The opening camera path connects the salon, coloured gemstones, sapphire necklace and historical brooch. The original salon and gemstones have separate desktop and portrait views. The later rooms use centred responsive crops. The arch and room beyond it move on separate depth planes.
- The collection and service pages connect through the Art Deco gallery, sale room, consignment office, viewing salon, gemmology workshop and reception. Tests cover room links, reversible scrolling, keyboard entry, direct reading links, motion preferences, magnification and focus return. A separate local check covered navigation with WebGL disabled and the script-free mobile route from historical jewellery to contact.
- The interiors, including the saleroom and reception, are computer-generated visualisations. Confirm usage and check mobile crops on the client’s devices before release.
- The buyer, seller and auction links select the appropriate enquiry topic. Validation reports the first error. The preview test confirmed that successful validation makes no delivery request.
- The history below records earlier design studies and their original test counts. Comparison artwork is stored separately from the website source.

### Mobile lab results

Two runs of Lighthouse 13.7.0 on the local production build scored 99 for performance, 100 for accessibility and 100 for best practices on the homepage. SEO scored 66 because search indexing is disabled in preview. Both runs recorded a 2.2 s largest contentful paint and a 0.004 layout shift score. Total blocking time was 60 ms and 30 ms. These are simulated results at 412 × 823 CSS pixels, 1.75 device pixel ratio, 4× CPU slowdown and 1638 Kbps throughput. Field results and the public site's crawlability require separate verification.

The entrance prioritises the correct door crop. On phones up to 500 CSS pixels wide the image is an 828-pixel WebP variant. Small portrait touch screens use the existing layered animation without a WebGL startup. The door swing, jewel alignment, skip controls and scroll sequence stay in place.

### Before public release

Confirm the company details, rights and final photographs, Polish privacy information and auction rules. Configure a verified mail sender, recipient and rate limiting, then test actual delivery. Keep the calendar empty until confirmed records exist. Collect owner approval before changing the production domain. Check screen-reader behaviour, real mobile devices and production indexing during release.

## Refined homepage

The current homepage uses the catalogue layout. Three equal columns lead to the Polish collection pages. At tablet widths, the historical jewellery photograph and caption occupy a full row. On phones the links stack, and the auction information follows the gallery. Removing the second list of links brings the first photograph 171 pixels higher on a 390-pixel screen.

The desktop headline is about four percent smaller and the photograph settles over 4.8 seconds. Reduced motion disables the effect. The mobile menu groups the auction services, specialities and house information. The new shared footer links the wordmark to the homepage and the contact invitation to the enquiry page.

The production build, type checks, lint, three unit tests and 13 browser tests passed. The browser checks include the three gallery destinations, the footer and menu navigation, reduced motion and horizontal overflow. The comparison page was reviewed at all nine combinations of layout and width using a local server. Direct file viewing was unavailable in the in-app browser. The comparison controls are separate from the site.

- Desktop comparison and phone comparison show the earlier page on the left.
- Tablet page and mobile navigation show the responsive layouts.
- Gallery studies include the catalogue, a historical feature and alternating spreads at 1440, 768 and 390 pixels.

## First design pass

The notes below document the original design before the homepage refinements. The horizontal index, original type measurements and earlier test count apply to that version.

### Findings

The final review found no open P0, P1 or P2 issues. Both primary actions are links, and visitors can move from the collection index to the relevant Polish category. On phones, the photograph appears above the two-line heading. On desktop, both lines end before the ring.

The first desktop comparison showed tighter type and a slightly higher text block than the reference. The first line occupied roughly 510 pixels compared with about 560 in the mockup. I adjusted the tracking for the two lines separately, raised the font size from 5.18 to 5.26 vw and reduced the bottom padding bias. In the repeat capture the first line occupies about 560 pixels, with the italic line clear of the stone. The phone heading remained two lines at both 320 and 389 pixels. See first capture and revised detail.

### Comparison evidence

The visual reference is the first image in the second round, originally 1774 × 887 pixels. The two viewport regions exclude the one-pixel separator. The images below show the top of the Polish homepage with the menu closed, no hover or focused control, and motion settled. Browser captures used Chromium at one device pixel per CSS pixel with reduced motion. No tablet reference was supplied.

| Screen | Reference pixels | Rendered CSS and pixels | Evidence |
| --- | --- | --- | --- |
| Desktop | 1384 × 887 | 1384 × 887 | Paired view, both scaled to 805 pixels wide |
| Mobile | 389 × 887 | 389 × 887 | Paired view, original size |

Each comparison has the target on the left and the working site on the right. The detail pair uses matching 730 × 441 crops at x 37, y 245. The desktop and mobile openings preserve the order of the photograph, headline, primary and secondary actions and collection links for their respective layouts.

- **Typography and content.** The client’s Polish headline is live EB Garamond with a true italic second line. Lato renders the navigation and controls. The regular 400 and bold 700 weights preserve hierarchy. Diacritics, the English wordmark and Polish navigation were checked. The website uses the supplied vector trace and the client’s exact Polish strings where the generated mockup varied.
- **Spacing and hierarchy.** The full desktop image starts just below the masthead. The index starts near y 782 on desktop and y 689 on mobile. The primary action is filled and the secondary action underlined. The ivory gallery continues below the captured reference. The logo is centred on the phone as specified in the original brief.
- **Colour.** Dark green #071d16, ivory #f5f1e9 and champagne #edd5ad carry the opening composition. The warm paper and burgundy accent appear on editorial pages. The active navigation has a visible underline. Keyboard controls retain focus outlines.
- **Images and icons.** The built-in ImageGen master is 1876 × 838. The prompt requested a text-free studio image. The responsive crops retain the gold setting, emerald facets, velvet texture and dark space for the headline. The largest phone WebP is 128,350 bytes. Phosphor light arrows and menu icons use local MIT-licensed files. The new image is illustrative. For a full-width high-density production image, request a larger approved original.
- **Related pages.** Reviewed selling, expertise, historical jewellery and the full desktop and phone galleries. The supplied gloved-hand and loupe images illustrate the services. Printed-catalogue accents appear on the history and about pages.

### Verification

- [x] Production build, TypeScript, lint and all three unit tests passed.
- [x] Twelve browser tests passed. All ten Polish routes were checked at 1440, 1024, 768, 390 and 320 CSS pixels for assets, links and horizontal overflow. The selected axe rules returned no violations at 1440 and 390 pixels.
- [x] The hero test checked two-line heading layout, collection routes, image selection and reduced motion at 1384, 389, 320, 768, 1024 and 1920 pixels.
- [x] Mobile menu opening, Escape and focus return, buyer and seller enquiry topics, validation and disabled preview submission were verified.
- [x] In the Codex browser, followed the homepage to upcoming auctions, seller information and contact. The sale topic was selected. No console errors appeared during that journey.

## Follow-up

The logo is precisely centred on phones despite a small leftward offset in the generated artwork. The gemstone reflections differ slightly from the concept. Both are acceptable for this design review. Screen-reader acceptance, device testing on iOS and Android, live mail delivery and field performance remain unverified.
