# NEXT Website — final visual polish and review (V2.1)

Base: NextWebsite-UI-UX-Gameplay-V2.zip. Full source archive, not a production build.

## Final changes
- Single dimensional arena in the network hero, with natural turf, block-built terraces, goal nets, floodlights and Minecraft-inspired player illustrations. Football and BlockBall have lime/cyan accents rather than unnatural turf colours. Game selection cards use different close-up compositions; interactive gameplay sections preserve all six illustrations per mode. The SVG is original schematic artwork, not a screenshot, actual stadium or verified physics simulation. No external image requests or new dependencies.
- Training page starts on its relevant challenge illustration. Navigation active-state is scoped to the mode's actual ranked route or ranked leaderboard tab; nested player-profile ranked sections no longer highlight the main ranked menu. Query changes use Wouter's existing useSearch API.
- Existing editorial content, SEO routes, dictionaries, APIs, backend, database files and competitive pages retained. Compared byte-for-byte against V2: 6 modified source files, 1 new component, 0 deletions. The initial archive's omitted .git and generated .tsbuildinfo caches remain excluded.

## Verification results
- 5/5 automated SEO tests passed (`node --test artifacts/next-football/seo/routes.test.mjs`): locale coverage, route resolution, canonical, hreflang, schema, HTML generator and sitemap. 185 indexable URLs.
- All 272 TypeScript/TSX/MTS source and declaration files parsed without syntax errors. New arena component additionally passed isolated strict TypeScript checking with minimal JSX declarations. This is not a full project typecheck.
- 210 Chromium snapshots (7 pages × 5 locales × 5 widths, plus open mobile menus at 320px): no document-level overflow greater than 2px. Visual inspection of desktop and mobile. 12 arena scene variants independently rendered with no invalid numeric geometry or document-level overflow.
- 129 distinct internal URLs found in those preview pages: all recognized by the shared routing registry. This checks route shape, not database/API data or click handlers.
- Preview is generated from TSX markup with a minimal renderer, mocked unavailable API results, placeholder icons, and local Tailwind CSS. External fonts and unavailable CSS plugins omitted. Not a real React build/runtime test.
- Attempted registry access again: EAI_AGAIN DNS error for registry.npmjs.org. Full dependency install, pnpm build, production typecheck, React event/navigation tests, live database and Railway deploy remain unverified. No GitHub changes made.

## Before publishing
Use the existing project environment and run the commands below (see SEO_PLAYER_ACQUISITION.md for details). Keep .git and credentials in your own existing checkout. Do not deploy until the build and smoke checks pass.

```sh
corepack enable
pnpm install
pnpm --filter @workspace/next-football test:seo
BASE_PATH=/ PORT=3000 pnpm build
pnpm start
```

Smoke-test homepage, both mode overviews, guide and training pages, all 12 gameplay selectors, copy IP, menu, language switching, existing ranked/league/UT/profile/admin pages, live data, 404, sitemap and robots.txt. Confirm the production build includes both dist/public and dist/seo. No DB migration is required.
