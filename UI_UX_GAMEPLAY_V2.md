# NEXT Website — UI/UX & Gameplay V2

Base: NextWebsite-SEO-Player-Acquisition(1).zip. All server/API/database logic and existing dashboard pages are unchanged. This is a complete website source archive, not a compiled production build.

## What's new
- Network landing: concise hero, one copy-IP control, live status retained, separate Football and BlockBall game cards, first-match journey, existing live competition desk retained.
- Both mode overviews: differentiated visual theme, practical guide and join actions first; six interactive mechanic selectors with tactical illustrations; live competition highlights and panels retained below the gameplay presentation.
- Guides and comparison: same verified mechanic copy, numbered guide cards, explicit visual comparison. `/how-to-play` opens with joining instructions, before the next steps.
- Navigation: network vs game-specific routes; desktop dropdown for network utilities; horizontal mode navigation and grouped mobile menu; mobile menu closes on navigation or Escape; footer divided into two games and network utilities.
- Localized editorial content and navigation in EN/IT/PL/ES/DE; route-specific SEO and sitemap remain intact. Main gameplay copy is included in generated HTML, not only JavaScript.
- Verified official Football ranked recording: https://www.youtube.com/watch?v=wCDKiqCYyK0 (published 2025-08-20). Click opens YouTube; no embedded player or external requests before a click. BlockBall links to the official network channel, not a falsely attributed clip.

## Gameplay provenance
Source-only archives used for editorial verification (not modified or included in this website):
- Soccer-Rarity-Rebalance-20261203.zip: `Ball.java`, `Events.java`, `DoubleJump.java`, `game/GameMode.java`, `training/TrainingChallenge.java`, `training/TrainingChallengeManager.java`, `replay/`, `ultimate/`.
- blockball(20261203-032520).zip: `replay/`, `build/`, `ultimate/`, `DiscoveryTips.java`, `Commands.java`.
- NextBlockball(5).zip: plugin source and command registrations.
- scripts.tar(20261202-002444).gz: `triggers/events/BallLeftClickEvent.sk`, `BallRightClickEvent.sk`, `BallTouchPlayerEvent.sk`, `engine/logic/*Volleyball.sk`, `league/league_fouls.sk`, `league/league_offsides.sk`, `league/league_corners.sk`.

The diagrams are intentionally schematic (not actual match footage, real stadium geometry, measured trajectories or a physics simulator). No screenshots of the server were present in the supplied website assets. Do not treat a feature's presence in source as proof it is enabled in the production server configuration. BlockBall-specific training challenges and Football-only special modes are not advertised for BlockBall.

## Verification
- `node --test artifacts/next-football/seo/routes.test.mjs`: 5/5 passing, including all locales, canonical/hreflang, sitemap, route and HTML generation, distinct gameplay copy and video link.
- TypeScript parser: 271 files (including declarations), no syntax errors. This is **not** a full typecheck.
- Chromium visual preview: 210 combinations of 7 public pages × 5 locales × 5 viewport widths, plus open mobile menus at 320px. Widths 320/390/768/1181/1440. No document-level horizontal overflow > 2px.
- Preview generated from the actual TSX markup with a minimal renderer, mocked unavailable API results, placeholder icons and locally compiled CSS (Tailwind 4.1.10; external font and missing animation/typography plugins omitted). It verifies layout, not React hydration, event handlers, or production API integration.
- Full build unavailable: npm registry DNS returned EAI_AGAIN; dependencies and pnpm are not installed locally. Do not deploy before full build, runtime and interaction tests.

## Deploy / QA
1. Install the project's pinned pnpm version and dependencies as in SEO_PLAYER_ACQUISITION.md. Run `pnpm run build` at repository root with existing environment variables (`PORT`, `BASE_PATH`, database and Railway variables as currently configured).
2. Run `pnpm --filter @workspace/next-football test:seo` and verify production startup.
3. Test `/`, `/football`, `/blockball`, `/compare`, `/how-to-play`, both `/guide` pages, `/football/training`; switch languages; click every gameplay selector; copy IP, open/close menu, use back/forward and navigate directly to ranked, league, player and Ultimate Team routes.
4. Check live API data, verify metadata and sitemap, inspect 404 and localized URLs, and test at 320/390/768/1440 px. No database migration or GitHub modification required.
5. For future real gameplay media: replace tactical illustrations with actual server screenshots or add a curated BlockBall video beside the official Football recording in `src/components/gameplay-showcase.tsx`; keep meaningful alt text, accurate captions, lazy loading and distinct per-mode media. Use only actual footage of the correct game mode.
