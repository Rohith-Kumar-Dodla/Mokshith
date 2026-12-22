# DailyDropp Client Phase 01 — Homepage redesign

## Executive summary

DailyDropp now opens on a wholesale storefront with prominent search, real department navigation, product merchandising, a business onboarding call to action, and an original temporary wordmark. Guests can browse public catalog data. Registered vendors can adjust order quantities, add eligible stock to their cart, and manage their wishlist through the same services used in the vendor portal. The work is staged locally for client review.

## Starting point and assessment

Work started on branch `clientChanges` at `9cf9459c2c9347cea929e0c9c41cc36e31d5efd3`. The working tree was clean and tracked `origin/clientChanges`. The handover baseline on `v2/supplier` at `cc8c882868aab080fe22633659c42f8a7fa720c7` was historical. The technical handovers, indexed appendices, readiness audit, and P0–P2 reports were consulted for relevant routes, permissions, runtime and verification history. [Frontend handover](DAILYDROPP_FRONTEND_HANDOVER.md) · [Backend handover](DAILYDROPP_BACKEND_HANDOVER.md) · [Readiness audit](DAILYDROPP_FINAL_READINESS_AUDIT.md) · [P0](DAILYDROPP_P0_REPORT.md) · [P1](DAILYDROPP_P1_REPORT.md) · [P2](DAILYDROPP_P2_REPORT.md)

The old landing page mixed live product and category previews with a simulated dashboard, example prices, stock-photo category fallback, unsupported performance and credit claims, app-store placeholders, and dead footer links. Its large inline stylesheet included a global reset. Its public marketing navigation sat above the existing role-protected vendor portal. Product listing, checkout and order management continue to use that portal.

## Research and design direction

- BigBasket puts named departments and topical merchandising close to the top of its grocery homepage. DailyDropp adopts early department discovery and keeps its labels tied to the catalog. [BigBasket](https://www.bigbasket.com/)
- Faire combines wholesale search, a compact category index and business account entry points. That pattern informed the DailyDropp header and the separation between public browsing and account actions. [Faire](https://www.faire.com/)
- Amazon Business presents bulk purchase and account registration as distinct shopper tasks. The indexed page informed the copy around minimum quantities and business registration. [Amazon Business India](https://business.amazon.in/)
- Walmart places search and account actions near each other and uses individual merchandising panels with focused actions. DailyDropp uses a single hero and a compact, conditional offer strip. [Walmart](https://www.walmart.com/)

Research covered publicly accessible page content. Blinkit returned client-side HTML, and the Amazon Business homepage could only be reviewed through its indexed excerpt. Location-gated inventory, checkout, interaction timing and mobile animation behavior on the reference sites were outside the evidence. No reference-site copy or assets were incorporated.

The design uses navy and cobalt framing, a product still life, a shallow department tray, a denser product grid, and simpler business and account sections. System typography keeps the hierarchy readable at small widths and removes an external font dependency. Imagery does the visual work in the hero. Home-specific CSS uses the existing Tailwind palette and scopes rules to the storefront and its named elements.

## Homepage section inventory

| Section | Behavior |
| --- | --- |
| Announcement and maintenance | Compact wholesale positioning and the existing configurable maintenance notice from the app shell. |
| Header and department navigation | DailyDropp wordmark, accessible catalog search, horizontally scrollable live departments, guest sign-in, role-aware dashboard entry and vendor-only cart and wishlist. |
| Hero | Responsive wholesale editorial image, catalog link and a context-aware register or dashboard link. A stable hero keeps the main shopping action available while catalog data loads. |
| Shop by category | Active departments, managed images when available, keyboard-accessible horizontal scrolling, and child categories under the selected department. |
| Catalog | Server-backed product search, category filters and pagination, product cards, unit, MOQ, stock, public price, and vendor quantity pricing, cart and wishlist controls. Uses catalog ordering and omits unsupported ratings and collection labels. |
| Promotion | One valid stocked product promotion on the default first page, using the name returned by the catalog and linking directly to its product. Omitted when there is no eligible row. |
| Business benefits and account | Bulk ordering, stock and pack visibility, order tracking and invoices. Existing registration, sign-in and role-mapped dashboards provide the account paths. |
| Footer | Brand, catalog and account navigation, authenticated customer support and registered business attribution. Public policy, contact and social links need verified destinations from the client. |

The repository has product promotions and admin catalog management. It has no homepage campaign-banner manager, authenticated location selector or guest location storefront workflow. Delivery address collection belongs to existing account and checkout flows. The homepage uses the existing maintenance announcement and a catalog promotion instead of fabricating banners or delivery options.

## Brand migration and existing palette

`Production/ME/src/brand.json` supplies the name, logo alternative, asset paths, title and description. `BrandMark.jsx` combines the symbol and wordmark for the storefront header, footer and public authentication navbar. Shared portal branding uses the same name and symbol. The Vite HTML transform emits central metadata into page source for crawlers and previews. The existing canonical and backend origins carry through. There was no web app manifest. The generic loading message requires no legacy-name substitution.

The temporary mark and favicon live at `Production/ME/public/dailydropp-mark.svg`. Replace that file with an approved monochrome-compatible mark or update the `logo` and `favicon` entries to new public assets. If the approved artwork contains the full wordmark, render the full asset in `BrandMark.jsx` with `logoAlt` as the image’s accessible name, and provide a square mark for the portal sidebar and favicon. Review the header and footer at 320 px after replacement.

| Existing token | Value and use |
| --- | --- |
| Primary | `#0F172A`, hero, footer and main text |
| Secondary | `#2563EB`, search, primary controls and mark |
| Accent | `#38BDF8` and existing Tailwind sky shades, hero emphasis and dark-surface focus |
| Background and text | `#F8FAFC` and `#111827`, inherited surfaces and body text |
| Surfaces and borders | White with existing Slate and Blue shades |
| Success, warning and danger | Existing Emerald, Amber and Red shades use darker text variants for stock and feedback. Global semantic tokens are `#10B981`, `#F59E0B` and `#EF4444`. |

Mokshith Enterprises remains the legal attribution. Invoice, GST, settlement, payment descriptors, procurement notices and supplier warehouse naming still use their legal or operational identities. Internal npm, database, auth/account, upload path, event and deployment identifiers retain their existing values. Internal staff welcome notifications remain associated with the operating entity. The customer password-reset email subject now says DailyDropp. The email delivery service still lacks a provider in this repository, so delivery requires separate environment verification.

The hero uses two local WebP files, 36,310 bytes at 640 px and 98,998 bytes at 1024 px. The built-in image generation tool created the original studio photograph. It illustrates wholesale restocking with generic unbranded packs. The artwork is reviewable alongside the temporary logo. Catalog images use existing URLs with lazy loading and an icon fallback. Category images use stored pictures when available and omit unrelated stock photos.

Hero image generation prompt

> Photorealistic editorial hero photograph for an Indian business wholesale storefront, landscape 3:2. Camera at counter height looking at a well-composed group of wholesale grocery supplies: generic unbranded kraft sacks and cardboard cartons, one clear bag of rice, clear jar of pulses, a clear bottle of golden cooking oil. Stacked as a compact still life with one deep cobalt reusable freight crate on a blue counter, fully visible with generous framing margins. Crisp cool blue studio backdrop (#2563EB family), daylight-like directional lighting with grounded shadows. High-end grocery campaign photography, textured material, clean and purposeful. No labels, typography, logos, people, graphic overlays, discounts or watermarks.

## Integration, purchasing and motion

- `GET /api/v1/categories` uses the existing category service, envelope handling and mapper. Active rows are grouped using the returned `parentId`. Root and child navigation use the API IDs. No per-category fetch is triggered to build the navigation.
- `GET /api/v1/products` uses the existing product service and mapper. Its public projection and customer catalog scope supply products, pagination and active product promotions. Searches use the endpoint’s server-side product-name filter and carry their state in the URL. An abort signal cancels stale catalog reads. One page holds up to eight rows.
- The current cart and wishlist hooks use their existing routes, cookies, CSRF handling and response mapping. The home card uses shared quantity and pricing helpers and disables purchase below the MOQ or stock limit. Price shown to guests is the public base price. Vendor previews use existing quantity tiers, and cart and checkout services determine the final price. Vendor product details, cart, wishlist and support links use their existing protected routes.
- Backend change is limited to customer copy in the password-reset email subject. Catalog, permissions, currency, financial logic, inventory and admin routes keep their established contracts.
- Motion is limited to short hover and button transitions. The page has static skeletons, no scheduled rotation and no JavaScript-dependent content reveal. Reduced motion disables transitions and image scaling. Image aspect ratios and card media slots are reserved in CSS.

## Files changed

All frontend paths below are relative to `Production/ME`.

| Change | Files |
| --- | --- |
| New brand and imagery | `src/brand.json`, `src/components/BrandMark.jsx`, `public/dailydropp-mark.svg`, `public/wholesale-hero.webp`, `public/wholesale-hero-small.webp` |
| New homepage components and styles | `src/pages/Home/CatalogImage.jsx`, `src/pages/Home/StorefrontHeader.jsx`, `src/pages/Home/StorefrontProductCard.jsx`, `src/pages/Home/catalog.js`, `src/pages/Home/home.css` |
| Existing homepage and shared components modified | `src/pages/Home/Home.jsx`, `src/components/Footer.jsx`, `src/components/Navbar.jsx`, `src/components/common/PortalSidebar.jsx`, `src/layouts/DashboardLayout.jsx` |
| App configuration and services | `index.html`, `vite.config.js`, `src/main.jsx`, `src/services/productService.js` |
| Removed homepage-only sections | `src/components/sections/BusinessFeatures.jsx`, `MobileAppPromotion.jsx`, `ProductCategories.jsx`, `SocialProof.jsx`, `WholesaleDeals.jsx` |
| Browser checks | `playwright.p2.config.ts`, `tests/e2e/storefront-home.spec.ts`, `tests/e2e/p2-portal.spec.ts`, `tests/e2e/p2-accessibility.spec.ts`, `tests/functional/vendor-browse.functional.spec.ts` |
| Backend branding | `Production/b2b-backend/src/modules/auth/auth.service.js` |
| Review evidence | This report and the three browser captures linked below |

## Verification and screenshots

### Baseline and automated results

| Check | Starting branch | Phase 01 |
| --- | --- | --- |
| Frontend Vitest, including existing unit, component and integration coverage | 370 passed across 91 files | 370 passed across 91 files |
| Frontend lint | Passed | Passed |
| Frontend Vite production build | Passed | Passed |
| Isolated Chromium P2 suite | 33 passed from an archived starting revision | 47 passed, comprising 33 baseline regressions and 14 new storefront checks |
| Backend Jest auth, session and auth integration | Historical evidence in P0–P2 | 53 passed across three suites |
| Backend Jest product catalog visibility, product, category and cart integration | Historical evidence in P0–P2 | 109 passed across four suites |

Commands were `npm.cmd test -- --run`, `npm.cmd run lint`, `npm.cmd run build`, and `node node_modules/@playwright/test/cli.js test --config=playwright.p2.config.ts` from `Production/ME`. Backend commands used `npm.cmd test -- --runInBand` with the named suites. The host provided Node 26.13.1 and local installed modules. The repository pins Node 22 for releases. The full cross-browser and environment-backed functional matrix was outside the isolated run. Playwright setup used localhost API fixtures and desktop Chromium. The backend integration tests used their disposable database setup. No production data or account credentials were used.

### Functional, responsive and accessibility evidence

- Guest coverage exercises the catalog CTA and keyboard focus, promotion anchor, pagination, root and child category behavior, product-name search, and sign-in without protected shopping requests.
- Vendor coverage exercises the product-detail and cart destinations, quantity tiers, MOQ and stock bounds, a CSRF-bearing add-to-cart request, cart count feedback, and both saving and removing a wishlist item. Staff account coverage verifies its dashboard path and role-appropriate controls.
- Loading, HTTP failure, retry, an empty search and missing product imagery are browser-tested. Existing Chromium regressions cover maintenance, auth redirects, recovery, 2FA, protected portal routes and mobile portal navigation.
- Tested widths are 320, 360, 375, 390, 414, 768, 1024, 1280, 1440 and 1920 px. Checks cover scroll width, search visibility, category navigation and zero-duration transitions under reduced motion. Horizontal department rails intentionally scroll within their own bounds. Representative mobile, tablet and desktop pages were visually inspected.
- Automated axe scans use WCAG A and AA rule tags through 2.2 at 390, 768 and 1440 px. Keyboard testing covers the skip link and focus on the newly selected catalog heading. These results apply to tested states and do not establish complete WCAG conformance. [W3C WCAG 2.2 target-size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

### Lab performance

Five cold Chromium visits to a local production preview used a 390 × 860 mobile viewport, 4× CPU slowdown, 150 ms network latency and 1.6 Mbps download throughput. Public responses were mocked at the API boundary. The build chooses the 640 px image on mobile, begins fetching it during homepage startup, lazy-loads catalog imagery and reuses system fonts. The largest-interaction sample covers browsing and search. Field INP requires real-user data.

| Metric | Phase 01 lab result | Target |
| --- | --- | --- |
| Largest Contentful Paint | Median 2.55 s, range 2.48–2.72 s | ≤ 2.50 s. The median missed by 48 ms. |
| Cumulative Layout Shift | 0.000 in all five runs | ≤ 0.10 |
| Slowest sampled interaction per run | Median 152 ms, range 136–224 ms | ≤ 200 ms for field INP. Two lab runs exceeded 200 ms on the sampled actions. |

Before the route-aware image preload, an exploratory isolated run had a 2.74 s median LCP. These five-run observations are sensitive to host load and API fixture timing. Complete hosted field verification remains open.

The previous home route chunk was 46.15 kB JavaScript (8.12 kB gzip), excluding separate lazy sections. The replacement build reports 18.24 kB JavaScript (6.06 kB gzip) and 12.22 kB scoped CSS (3.22 kB gzip). The build emits separate scoped homepage CSS. Compare real asset and API latency on a hosted candidate before release.

### Browser captures

Product names, prices, imagery and promotions in these captures are browser fixtures. The temporary logo, hero photograph, typography, layout and controls are the implemented storefront.

- [Desktop, 1440 px](docs/screenshots/client-phase-01/homepage-1440.png)
- [Tablet, 768 px](docs/screenshots/client-phase-01/homepage-768.png)
- [Mobile, 390 px](docs/screenshots/client-phase-01/homepage-390.png)

## Known limits, decisions and rollback

The client still needs to approve or replace the temporary logo and review the hero and public copy. Verified public support details, policy URLs, and social destinations are needed before adding footer links. Hosted verification requires an approved environment and representative inventory, promotion data and customer accounts. Real provider email delivery and real-user Core Web Vitals remain outside the local evidence. Review the visual result with the client’s actual catalog photos, including long names, missing photos and low stock.

Regression attention should focus on vendor session restoration, promotion timing, customer contract pricing at cart and checkout, and the shared authentication navbar and portal brand label. The homepage remains passive for staff accounts. Release rollback can restore the phase’s frontend files as a unit from the starting revision and independently revert the email subject. No migration, data restore or infrastructure rollback is required for this diff.

## Final acceptance checklist and review status

- [x] DailyDropp presented consistently with a centrally replaceable temporary brand asset.
- [x] Original storefront redesign uses existing brand colors, real catalog contracts and existing purchase authorization.
- [x] Hero and footer links target real sections or routes. Unsupported promotional claims and placeholder links were retired.
- [x] Unrelated page layouts, dashboards, purchasing rules and statutory business records were preserved.
- [ ] Client approval of the temporary visuals and copy and verification against hosted catalog data.
- [ ] Production release approval and release-specific verification.

- [x] Ten responsive widths verified, with representative axe scans and keyboard checks.
- [x] Available isolated checks passed and representative screenshots are attached.
- [ ] Hosted performance and real-user Core Web Vitals measured against the release targets.

**Review status.** Ready for client design review with the fixture-backed screenshots and local storefront. Hosted catalog, provider delivery, performance and release approval remain open.

## Client Phase 01.1 — Visual correction

### Review and direction

Reviewed the historical Mokshith homepage at `9cf9459c2c9347cea929e0c9c41cc36e31d5efd3` on `clientChanges`, and the Phase 01 working-tree version and captured screens. The historical page had stronger compositional variety. Phase 01 brought in working catalog and account flows, but the single dark hero, heavy type, repeated placeholders, limited merchandising and sparse footer worked against the shopping experience. This correction keeps the catalog, purchase and branding work and rebuilds the shopping composition around a bright three-panel hero, compact department tray, editorial imagery, and a richer buying journey.

- BigBasket’s searchable grocery experience and prominent named departments informed placement of the department rail and category shelf. [BigBasket](https://www.bigbasket.com/)
- Faire combines named categories, wholesale search and intentional placement of account actions. The DailyDropp navigation similarly keeps catalog activity and account entry adjacent. [Faire](https://www.faire.com/)
- Udaan puts wholesale purchasing and retailer registration at the center of its positioning. DailyDropp uses its own verified workflow around orders, quantity tiers and invoices. [Udaan](https://udaan.com/)
- Shopify’s public examples show split editorial compositions and direct collection links across desktop and mobile. DailyDropp applies those patterns with original copy and photography. [Shopify store examples](https://www.shopify.com/examples)
- Amazon Business’s bulk guidance connects quantity-based rates with product and cart decisions. DailyDropp exposes the existing quantity tiers to eligible signed-in purchasers. [Amazon Business bulk purchasing](https://business.amazon.in/en/key-features/bulk-purchase)
- Blinkit exposed its client-side source and Zepto could not be opened during research. Their authenticated or location-dependent experiences were outside the review. [Blinkit](https://blinkit.com/) · [Zepto](https://www.zeptonow.com/)

### Typography and palette

The pre-redesign landing page declared `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif` on its body. The repository has no tracked homepage font file or remote font import and no Tailwind `fontFamily` override. Its legacy hero used 3.5rem at weight 800 and 1.1 line height. Section headings used 2.5rem at weight 800. Both used `-.02em` tracking, and the hero subtitle used 1.6 line height. The correction restores the exact historical family order in scoped storefront CSS. The hero uses a responsive headline capped at 56 px with weight 700, `-.022em` tracking and 1.07 line height. Section headings reach 32 px, controls generally use 14 px, and product and body type use moderate weights. Chromium confirmed the computed historical family list and rendered `SegoeUI-Bold` from the installed Segoe UI family. The headline computed to 700 at 56 px desktop and 30.81 px mobile. Computed navy and blue also matched the tokens.

Tailwind’s existing navy `#0F172A`, blue `#2563EB`, sky `#38BDF8`, slate background `#F8FAFC`, text `#111827`, and established lighter slate, blue, and sky shades provide the UI palette. White dominates the shopping content. Navy frames the announcement, selected promotional compositions, final CTA and footer. No global theme change was needed.

### Homepage inventory

| Brief section | Implementation |
| --- | --- |
| 01 Announcement | Verified wholesale positioning, buying-journey link, and the existing configurable maintenance banner. There is one merchandising message, so the strip stays static. |
| 02 Navigation | Replaceable DailyDropp wordmark, search form, sign-in or dashboard, desktop registration and vendor-only cart and wishlist. Mobile uses a full-width search row and compact account actions. The header scrolls with the page to preserve mobile space. |
| 03 Departments | Native keyboard-operable department disclosure, horizontal catalog links, bulk collection and conditional current offers. The disclosure supports Escape and focus restoration. |
| 04 Signature hero | Cool studio leads and two supporting photo tiles. Their CTAs open the real catalog, categories and bulk section. Mobile places the supporting pair beneath a compact lead. |
| 05 Business advantages | Compact divided strip for bulk ordering, quantity pricing, order tracking and invoices. |
| 06 Shop by category | Active API categories and child relationships, stored category images, then matching on-page product images, then subject-matched editorial art or an initial where imagery is missing. Category failure has its own retry. |
| 07 Featured products | Existing customer-visible catalog ordering, cards with pack, MOQ, stock, price and existing vendor controls. A currently available backend promotion can appear above the grid. No popularity or ratings are inferred. |
| 08 Promotional discovery | Asymmetric light and navy photo features leading to the wholesale collection and a matching active catalog department, with a catalog link when no matching department exists. |
| 09 Bulk buying essentials | A compact collection selected from the first catalog page by MOQ greater than one or bulk pricing eligibility. Links take customers to the matching product and quantity-based pricing control. |
| 10 Shop by business needs | Shops by restocking task and exposes pantry or operating-supply shortcuts only when a matching real department exists. There is no repo-supported eligibility taxonomy for restaurant, hotel or office accounts. |
| 11 Explore Brands | Omitted. The public projection has no verified brand directory, approved logo data or brand destinations. Supplier or company names are not substitutes for product brands. |
| 12 New Arrivals | The first four items from the existing public repository query, which explicitly sorts by `createdAt: -1`. Collection links point to the matching catalog cards. |
| 13 Why DailyDropp | Split editorial story with an original retailer-at-work photograph and verified business capabilities. |
| 14 How it works | Connected four-step registration, discovery, quantity and tracking journey. Copy allows for verification. |
| 15 Business solutions | Wholesale, orders and invoice destinations. Credit and supplier administration claims are omitted from customer marketing. |
| 16 FAQs | Native keyboard-operable disclosures describing existing account, MOQ, pricing, order and invoice behavior. |
| 17 Registration | Navy photographic conversion panel, guest register/sign-in links and dashboard action for signed-in accounts. |
| 18 Footer | Four desktop groups with stacked mobile treatment, catalog navigation, account, help, vendor support and the existing Mokshith Enterprises copyright. No verified public contact details, legal-policy routes or social destinations were found. |

No homepage banner-management system or storefront delivery-location selector exists in the repository. Product promotion administration and delivery details in the established ordering workflow continue to supply those capabilities. No dashboard or checkout layouts were changed.

### Catalog diagnosis and verification

The development API base resolves to `http://localhost:5000/api/v1`; the production environment file resolves to `https://api.dailydropp.com/api/v1`. Chrome reproduced `net::ERR_CONNECTION_REFUSED` for the products, categories and public settings requests before any HTTP response, and command-line probes of both localhost address forms reported HTTP 000. The local outage observed here was a missing backend listener, before CORS, auth, database queries or response parsing. The hosted origin also returned no connection from this environment, so its environment and database availability remain unverified.

The existing API client keeps its interceptors and auth handling. Reviewed the Express CORS allowlist, public routes, public catalog filter and response mapping. The homepage now keeps independent department and catalog status, lets users retry a specific failed dependency, uses a cancelable product request, and handles the API’s product envelope without rendering substitute products. The homepage stays browsable when product or category requests fail. With the real Express app running at the configured origin and using disposable MongoDB and synthetic inventory, a fresh browser received HTTP 200 for products, categories, initial settings and a name search. A supplier-only row remained absent. The development API address therefore works when the local service is listening. Browser fixtures also exercise HTTP 503, retry and an empty result.

### Assets and motion

All art is temporary, original studio imagery from the built-in image generation tool. Optimized WebPs are under `Production/ME/public/storefront`. The primary hero serves a cropped mobile source and a wide desktop source, with route-aware preloading. Other editorial and product imagery is lazy-loaded. Catalog rows use existing image URLs. Test fixture images are confined to verification.

- `editorial-hero.webp`, `editorial-hero-small.webp` — “Wide 3:2 premium grocery campaign photograph, clean seamless very pale ice-blue studio backdrop with continuous blue floor. At the RIGHT two thirds an art-directed abundance of real wholesale pantry goods for Indian business buyers: unbranded clear bags of basmati rice and chickpeas, dark cobalt corrugated produce tray, glass bottle of golden oil, small cluster of tomatoes and deep leafy greens, kraft paper packages. Expressive modern commercial still life, slightly high three-quarter camera, rich believable textures, crisp side lighting and tasteful shadows. LEFT third empty pale blue, clean top and side margins. No writing, graphics, trademarks or artificial shapes.”
- `bulk.webp`, `pantry.webp`, `supplies.webp`, `resupply.webp` — “Create a single 2 by 2 contact sheet of FOUR separate premium commercial editorial photographs with straight clean split at EXACT midpoints, no gutters, no border, no lettering. Each image landscape, solids positioned on the right two-thirds so left can remain relatively clear. Top left: stacked navy wholesale crates with a glass oil bottle, rice and bulk pantry sacks, soft mid blue studio background. Top right: fresh lemons, bright tomatoes, dark green leaves and clear dry pantry jars on near-white cool gray studio background. Bottom left: neatly wrapped white takeout cartons, reusable kraft bags and white paper rolls on cool pale silver-blue studio stage. Bottom right: carefully arranged anonymous brown and blue boxed everyday wholesale essentials on a vivid cobalt tabletop, slanting afternoon light. Sharp photo-real studio advertising photography. No people, no text, no branding.”
- `shopkeeper.webp` — “Wide 3:2 editorial photograph, small Indian retail shop owner in muted blue shirt and navy apron taking inventory in a bright thoughtfully organized shop, rows of ordinary grocery packs in background, sunlight enters left; foreground unbranded cartons and paper list, candid at work and looking at stock, tasteful commercial photography, natural believable details, navy and cool blue cues but real natural colors. No readable text, no logos or watermarks.”
- `registration.webp` — “Wide 3:2 premium editorial advertising photograph for wholesale business registration, midnight navy storeroom backdrop, close-up of hands gently placing a plain cardboard package into an orderly blue delivery crate, subtle cool sidelight, foreground subject toward the right, clean and refined, real textures and no visible faces, no words or logos.”

- `category-*.webp` — “A 3-column by 2-row contact sheet with six independent photoreal editorial grocery category thumbnails. Equal rectangular cells, exact straight cuts at thirds horizontally and at half vertically, no lines or gutters. Each cell one centered tidy product group fully inside its own tile with generous margins, photographed on near-white very pale cool blue studio surface, soft clean shadows. Top left dry staple grains: white rice bag and small walnut-colored scoop, top center cooking oils: clear glass oil bottles and olive sprig, top right pulses: trio of bowls of chickpeas, split peas and kidney beans. Bottom left beverages: chilled bottled water and sparkling drinks in plain clear bottles. Bottom center commercial cleaning: blue trigger spray and white cleaning cloths. Bottom right packaging supplies: nested kraft takeout containers and paper carry bag. No logos and no visible text. Consistent editorial product framing, bright premium catalog photography.” These files illustrate category subjects when managed images are missing.

The storefront uses staggered hero text, restrained image hover movement, promotional and button feedback, a short department panel transition, FAQ opening motion, finite skeleton fading and cart confirmation motion. Capable browsers get CSS scroll-entry motion for selected editorial sections. All content is present from initial render. Reduced motion disables entrance, scroll-linked animation and decorative transitions. No animation or font dependency was added.

### Verification, files and review status

- Production build and lint passed. The route emitted 30.83 kB JavaScript and 25.41 kB CSS before gzip, and 9.24 kB and 5.87 kB after gzip.
- Isolated Playwright Chromium passed 48 checks, including the existing guest, vendor, staff, auth, portal and maintenance regressions. Verified no horizontal page overflow and active search and category controls at 320, 360, 375, 390, 414, 768, 1024, 1280, 1440 and 1920 px. Automated axe A/AA checks passed at 390, 768 and 1440 px. Keyboard testing covers skip navigation, focus after search, the department disclosure and FAQ. The browser also verified that a reduced-motion setting disables decorative transitions.
- Vitest passed 370 tests across 91 files with two workers. The first high-concurrency run overlapped browser and build work and failed four existing dashboard tests. All four passed in the successful full-suite rerun.
- Production-preview measurements used Chromium, intercepted catalog responses, 150 ms latency, 1.6 Mbps download and a 4× CPU slowdown for three 390 px visits. Mobile LCP was 2.64 s median (2.42–3.15 s), above the inherited 2.50 s target. CLS was zero in all recorded runs and the median slowest sampled interaction was 168 ms (128–328 ms). A separate unthrottled 1440 px check recorded 0.29 s LCP and zero CLS. An earlier concurrent run recorded 4.03 s mobile LCP median, showing sensitivity to host load. These are local lab observations, not hosted or field INP.
- Full-length visual review covered desktop, tablet and mobile. It prompted a tablet hero contrast adjustment, a compact search prompt, improved category image fallbacks and correction of the first keyboard tab stop. The fixture screenshots depict synthetic products and prices. Editorial photographs and the storefront UI are the actual implementation.

Screenshots under `docs/screenshots/client-phase-01.1`

- [Desktop full page, 1440 px](docs/screenshots/client-phase-01.1/homepage-1440.png)
- [Desktop first viewport](docs/screenshots/client-phase-01.1/desktop-first-viewport.png)
- [Mobile full page, 390 px](docs/screenshots/client-phase-01.1/homepage-390.png)
- [Tablet full page, 768 px](docs/screenshots/client-phase-01.1/homepage-768.png)
- [Department menu](docs/screenshots/client-phase-01.1/category-navigation.png)
- [Product collection](docs/screenshots/client-phase-01.1/product-collection.png)
- [Catalog error and retry](docs/screenshots/client-phase-01.1/catalog-error.png)

Phase 01.1 source changes are in `Production/ME/src/pages/Home/{Home.jsx,StorefrontEditorial.jsx,StorefrontHeader.jsx,CatalogImage.jsx,catalog.js,home.css}` and `Production/ME/src/components/Footer.jsx`. Browser coverage is in `Production/ME/tests/e2e/storefront-home.spec.ts`. The WebPs and linked screenshots are additional artifacts. The Phase 01 working-tree files and historical captures are preserved.

Client decisions remain open for the final logo, editorial photo approval, approved public footer details, and a representative hosted catalog and deployment check. Hosted availability and field performance still require verification. The working-tree implementation and the seven captures are ready for visual review. Client approval and release verification remain pending. No deployment was performed.

## Client Phase 01.2 — Storefront sign-in and responsive verification

All homepage shopping, product, category, promotion, search, account and registration entry points now use the storefront access policy. Guests enter the existing sign-in page. This includes the shopping icons and registration shortcuts, and new users can continue via “Register here.” Signed-in buyers retain catalog filters, product details, wishlist and cart. Staff enter their authorized dashboard. FAQ, buying-guide links, logo navigation and department-menu operation stay public. The public catalog preview remains available, and guest-supplied filter parameters do not cause a filtered catalog request.

The policy waits for session restoration, then resolves the most recent queued entry. Terminal clearing by the existing API refresh flow also clears the provider’s verified in-memory permissions. Sign-in and 2FA keep using the server-issued role. Homepage-originated sign-in replaces the sign-in history item on success and supplies no return URL. The backend contracts, eligibility and route guards are unchanged.

| Verified server role | Existing dashboard |
| --- | --- |
| B2B_CUSTOMER or VENDOR | `/vendor/dashboard` |
| ADMIN | `/admin/dashboard` |
| SUPER_ADMIN | `/super-admin/dashboard` |
| DELIVERY_PARTNER | `/delivery/dashboard` |
| SUPER_ADMIN, internal supplier workspace | `/supplier-dashboard`, reached through the existing Super Admin workflow |

Supplier is not a separately supported web sign-in role for the internal supplier workspace. Role authorization and live account eligibility continue to be determined server-side.

The visual passes tightened the 320 px headline backdrop and kept a visible sign-in label at that width. Tablet search uses a compact submit button and moves department shortcuts into a disclosure before labels clip. The department menu can be dismissed outside or with Escape. The header stays in view on suitable desktop viewports, and short mobile or landscape screens retain their space. Cards support long product names and larger quantity controls within narrow columns.

Vitest passed 371 tests across 91 files. The responsive matrix covers 26 unique dimensions, including every requested viewport, landscape at 844 × 390 and 1180 × 820, and intermediate widths at 540, 767 and 1001 px. It also covers effective viewport reflow at 80%, 100%, 125%, 150% and 200%. Chrome passed 80 of 81 cases in the full run. The remaining case still used a guest fixture for a buyer-only action and passed with the corrected fixture in a five-case rerun. The Chrome suite also covered axe checks at 390, 768 and 1440 px, keyboard navigation, reduced motion, and touch emulation. Edge and Firefox passed all 11 representative checks each. Windows Playwright WebKit passed ten cases in the initial run and passed the failed touch case after the menu fix. Mobile coverage used browser emulation. Native browser zoom controls, physical devices, Safari on Apple hardware, and Samsung Internet were not tested.

The production build and lint passed. The homepage chunk measures 9.75 kB JavaScript and 6.41 kB CSS gzip. Chromium confirmed the original locally installed Segoe UI and the existing navy and blue color values. The production preview requests public settings, categories and the product preview as a guest. It selects the appropriate responsive hero source and does not fetch account shopping data. The 390 px production-preview lab recorded 2.73 s median LCP across three 4× CPU and 1.6 Mbps samples (2.66–3.44 s), above the 2.50 s target. CLS was zero in all runs. The unthrottled 1440 px sample measured 0.36 s LCP and kept search visible during scrolling. These are local fixture-backed measurements.

The latest screenshots are in [the existing screenshot directory](docs/screenshots) with the `phase012-` prefix. They use isolated catalog and account fixtures. Live sign-in, real device sampling and hosted performance were outside the verification environment.

No new Markdown file or production deployment was created. The approval decision remains with the client.

## Final homepage refinement and module lock review

- The sticky category row uses the existing categories and links. The scrollbar is hidden, desktop arrows scroll in both directions and disappear at their respective ends, and touch devices retain native swiping.
- Original Brands displays active, visible brand logos from MongoDB. The carousel loops, pauses on hover or keyboard focus, and becomes a stationary scrollable row under reduced motion. Brands with no image use their name. A brand can appear before any products are assigned.
- Explore Products uses the public catalogue and shows up to 12 products in a six-column desktop grid. Explicit featured selections lead the grid, and normal catalogue ordering fills the remaining places. The section uses the existing product detail, purchasing, wishlist and cart flows. Show all opens the general catalogue.
- Brand Management is under **Super Admin → Management**. It uses the existing homepage settings record and product associations. Super Admin can upload or replace logos, edit, search, reorder and deactivate brands, and delete a brand after removing its product associations. Brand links retain their original slug after a rename. The public homepage refreshes brand data on navigation or when its browser tab becomes visible again.

Chrome verified the layout at widths of 1920, 1440, 1366, 768, 390 and 360 px with no horizontal page overflow. The local storefront returned and rendered all four eligible catalogue products. The local dataset had no active brands. A separate browser session against the current API and a disposable MongoDB database verified Super Admin login, image uploads, brand creation and editing, refresh of the open homepage, deactivation and deletion. Browser regressions cover category arrows and swipes, the seamless carousel, product and brand failure states, search, role redirects, guest entry, cart and wishlist.

The browser also submitted a new vendor application to the isolated API, confirmed HTTP 201 and a stored pending account, and verified that sign-in showed the approval status. The local sandbox blocked the external password breach service during that registration.

The frontend production build and lint passed. Vitest passed all 376 tests. Chromium passed 84 homepage, authentication, navigation and accessibility checks, plus the separate brand and product failure check. Focused storefront checks also passed in Edge, Firefox and Playwright WebKit on Windows. Touch swipes were verified with Chromium touch emulation. The brand API integration suite covers role and CSRF enforcement, invalid upload content, duplicate names, concurrent changes, compatibility with missing legacy logos, persisted associations, safe deletion and immediate public visibility changes.

The full backend run passed all 770 tests across 81 suites with one worker and a worker memory limit. Backend lint reported no errors and 30 existing warnings. The audit updated test fixtures to generate current session tokens, moved the supplier aggregation check into the MongoDB integration suite, and made the Redis lock fallback test wait for its unique index. The login and registration screens and their production authentication logic were carried forward.

**Lock status.** Client visual approval and hosted verification remain open. The protected baseline covers the homepage, category navigation, brands, product discovery, header and search, login and registration, session handling, role redirects, and cart and wishlist entry points. Once approved and locked, dashboard redesigns should change these modules only for a critical defect, a security issue or a required integration. The authentication release also requires staging validation with the verified recovery email sender and production-scale capacity testing. See [the authentication verification guide](Production/AUTH_VALIDATION_RESTORE.md).
