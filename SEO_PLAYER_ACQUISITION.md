# NEXT — SEO & Player Acquisition update

Source: uploaded NextWebsite(20261203-210800).zip. The existing React/Vite/Express architecture and both modes are retained. No database migration or GitHub push is included. This is a source patch, not a deployed build.

## What changed

- Route-specific title, description, canonical, Open Graph and Twitter metadata, plus JSON-LD (Organization, WebSite, WebPage, VideoGame for the two modes and BreadcrumbList where applicable).
- One shared editorial registry (`artifacts/next-football/seo/content.mjs`) for 40 routes × 5 languages. The build generates 200 HTML snapshots, 185 indexable sitemap URLs and 10 non-indexable fallback snapshots. The same headings, text, guide steps and contextual links are rendered by React. This is **static editorial rendering before JavaScript**, not a full SSR of live database tables. React loads the live dashboard after mount. No separate crawler-only content is served.
- English remains at the existing URLs. Italian, Polish, Spanish and German have `/it`, `/pl`, `/es`, `/de` prefixes. `hreflang` is reciprocal, English is `x-default`, and the URL is authoritative. The language selector reloads the localized path, rather than silently changing the contents of an indexed URL; Automatic resolves the browser language only when selected. Existing translation dictionaries remain in place. New editorial text is translated explicitly. English `/en/...` and trailing-slash aliases redirect to the canonical form.
- The Express server serves route-specific snapshots from `artifacts/next-football/dist/seo` and Vite assets from `dist/public`. Invalid route shapes return HTTP 404 rather than a blanket 200; unknown API routes return JSON 404. Existing valid dynamic profile/history routes remain SPA pages with `noindex` (a nonexistent UUID/season is not resolved against the database for HTTP status). The admin, vote and player-search pages are not included in the sitemap. Admin authentication logic is unchanged. `noindex` is not access control.
- New player-facing `/how-to-play`, `/football/guide`, `/blockball/guide`, `/compare`, `/football/training`, `/network-stats`, `/hall-of-fame`, `/updates`, `/vote` routes. Hall of fame links to the existing season/award pages; updates links to official Discord/YouTube, rather than claiming a complete patch history. No gameplay footage or screenshots have been invented. The attached `blockey_net.png` is a reference image of a different site, not reused.
- The existing home and mode overviews retain their live panels, identity and links; new join instructions, mode-specific explanations, copy-IP and related links are visible to visitors. Existing player, ranked, UT and league route components remain in place.
- The network status endpoint performs a cached Minecraft Java status ping to the fixed public hostname `play.nextfootball.net` with bounded DNS/socket time and response size. It reports the proxy's advertised player count, not independently verified unique users. On failure it returns `online: null` (not a fictitious zero). Per-mode live player counts require an authenticated aggregate from the proxy; they are not inferred. The status endpoint adds no new package.
- `/network-stats` uses the full NextFootball ranked total (including banned entries, not active-player counts), and a separate read-only `COUNT(*)` for BlockBall, avoiding the existing top-250 endpoint cap. Counts remain distinct and are not added as if they were unique network players. No schema changes.
- `/vote` links to verified existing public TopG, MineRate and Modrinth listings. It does not award coins or keys or implement Votifier; that would be a separate Minecraft-server integration.

## Before publishing

The archive intentionally excludes the original `.git` folder, credentials/history and generated builds. Use a separate branch or working copy and merge the source files (do not overwrite `.git`). Keep your configured production environment variables. Node 22+ is recommended; the workspace uses pnpm 9.15.9.

```sh
corepack enable
pnpm install
pnpm --filter @workspace/next-football test:seo
BASE_PATH=/ PORT=3000 pnpm build
pnpm start
```

If running on Windows PowerShell, set `$env:BASE_PATH='/'` and `$env:PORT='3000'` before `pnpm build`. Use your normal Railway build environment and correct database configuration. Both `dist/public` and `dist/seo` must be included in the deployed artifact. Existing `pnpm build` automatically invokes the generator after Vite; don't run the generator against an already generated index without rebuilding Vite first. The application assumes the production site is hosted at the root of `https://www.nextfootball.net`.

Post-deployment checks (adjust the local port):

```sh
curl -I http://localhost:3000/
curl -I http://localhost:3000/blockball
curl -I http://localhost:3000/pl/football
curl -I http://localhost:3000/en/football/
curl -I http://localhost:3000/not-a-real-page
curl -I http://localhost:3000/admin
curl -I http://localhost:3000/sitemap.xml
curl -I http://localhost:3000/robots.txt
curl http://localhost:3000/api/public-network-status
curl http://localhost:3000/api/blockball/ranked/count
curl http://localhost:3000/pl/football | grep -E 'canonical|hreflang|<title>'
```

Expected: public routes 200; English alias 301; nonexistent page 404; admin `X-Robots-Tag: noindex, follow`; sitemap/robots 200; status integer or null, ranked count real DB total. Confirm `/football/ranked`, `/blockball/ranked`, `/football/main`, `/blockball/main/archive`, UT, both player profile types, admin login, locale switching and back/forward navigation in a desktop/mobile browser. Check `BASE_PATH=/`; other base paths are not verified. Confirm the JS and CSS assets load without 404. If outbound TCP is blocked on Railway, the count is gracefully unavailable; configure a trusted proxy status API in a subsequent patch instead of inventing a number.

## Search Console and directory workflow

1. Verify the domain property in [Google Search Console](https://search.google.com/search-console/) using the DNS record supplied by Google. Submit `https://www.nextfootball.net/sitemap.xml`. Inspect `/`, `/football`, `/blockball`, `/how-to-play`, `/pl/blockball`, and request indexing once after deployment. Check canonical selection, crawl and indexability. Search Console verification cannot be completed without access to domain DNS/account.
2. Add the same sitemap to Bing Webmaster Tools. Track search queries `minecraft football server`, `minecraft soccer server`, `minecraft blockball server`, `serwer piłki nożnej minecraft`. Check impressions, non-brand clicks, indexed pages and click-through rate over time; a high directory ranking is not proof of Google ranking.
3. Keep the network name, domain and public join IP consistent. For each directory select its actual sports, football, soccer, BlockBall, minigames or competitive tags **if available**; avoid casino as the primary positioning. Replace old descriptions and check that the IP pings correctly. Claim the listings where supported. Do not duplicate the network listing unless the directory explicitly permits separate entries and the modes use genuinely distinct endpoints.
4. Use original gameplay clips and screenshots from both games, not stock images; link to the relevant `/football` or `/blockball` page. Ask for genuine votes/reviews without spam or fake accounts. No paid placement or incentive is configured by this patch. Use rules-compliant Votifier integration only after reviewing the Minecraft-side code and directory policies.
5. For acquisition measurement, Search Console shows search clicks; use tagged website links where allowed (e.g. `?utm_source=topg&utm_medium=server_list&utm_campaign=discovery`). The site retains query strings on language selector navigation and the canonical omits tracking parameters. Optional analytics and first-join attribution are a subsequent setup; the patch does not add third-party cookies or send data to analytics services. Minecraft join conversion requires a proxy/server-side measure, not just IP-copy events.

## Ready-to-paste listing copy

**Display name:** NextFootball — Minecraft Football & BlockBall

**Short description:** Competitive Minecraft soccer network. Play Football or BlockBall, climb ranked ladders, join official leagues and collect Ultimate Team cards.

**Long description:**

Play football in Minecraft on NEXT. Choose between NEXT Football, with its own football mechanics and training challenges, and NEXT BlockBall, built around competitive BlockBall gameplay. Compete in ranked matches, follow Major and Lower League, explore player statistics, season history, cosmetics and Ultimate Team. New to Minecraft football? Join the network and learn the game with the community.

Server IP: `play.nextfootball.net`  
Website: https://www.nextfootball.net/  
Getting started: https://www.nextfootball.net/how-to-play  
Football: https://www.nextfootball.net/football  
BlockBall: https://www.nextfootball.net/blockball

**Polish short description:** Serwer piłki nożnej Minecraft: Football i BlockBall, mecze rankingowe, oficjalne ligi, Ultimate Team i statystyki. Dołącz: play.nextfootball.net.

**Verified listing links (3 Dec 2026):** https://topg.org/minecraft-servers/server-684579 ; https://minerate.net/nextfootball ; https://modrinth.com/server/nextfootball . Other directory availability/tags must be checked in the owner's listing dashboard.

## Validation performed in the patch environment

- Native Node tests: editorial links, 5-language route parity, valid/invalid paths, language round-trip, JSON-LD/canonical/hreflang, generated HTML and sitemap using the original HTML template with a simulated compiled asset. The tests execute the real generation script; they do not simulate actual Vite or Express behavior.
- TypeScript syntax transpilation for frontend and API source (143 files at initial check); this is not full typechecking.
- `corepack pnpm --version` could not download pnpm 9.15.9 because the sandbox cannot resolve registry.npmjs.org. No dependencies were installed, so a real workspace typecheck, Vite/esbuild production build, Express integration, browser screenshots and production DB/ping validation were not performed. Run the pre-deployment checks above. No guarantee of zero regressions until those pass.
