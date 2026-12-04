# Network content and leaderboard completion

Base: NextWebsite-UI-UX-Clean.zip. No database schema changes, plugin changes, new packages or GitHub writes. Both website frontend and API need to be rebuilt/deployed together.

## Updates / Hall of Fame

Updates now includes real editorial content, localized in EN/IT/PL/ES/DE and generated into static SEO HTML. The dated 3 December cosmetic rebalance was verified by comparing `soccer(20261203-033224).zip` against `Soccer-Rarity-Rebalance-20261203.zip`: only `Cosmetic.java` and `Crates.java` changed; 15 rarity entries changed. Other content is a source snapshot review, not a claimed live release date. Other verified source snapshots: `blockball(20261203-032520).zip`, `NextBlockball(5).zip`, `scripts.tar(20261202-002444).gz`. Hall of Fame reads official award rows via the existing paginated explorer, filtered by mode, league, season and award. No hardcoded winners. `LEAGUE_WINNER` is a player award, not a fabricated club standings archive.

## Leaderboards

- Ranked: peak MMR, losses, passes/match, Football draws and shots on target, shots/match, Football archived seasons; BlockBall current streaks. Current Football banned-player exclusion stays intact; finalized season rankings retain historical results.
- League: Football passes and shots on target; Football finalized histories and BlockBall seasonal records also expose wins, draws, losses, clean sheets, win rate. Current Football league table lacks these latter fields; UI hides them rather than manufacturing zeros. BlockBall league records do not contain passes/shots.
- Football Classic: shots on target, wins/draws/losses, win rate, goals and passes per match, preserving legacy fallback.
- Cosmetics: count distinct cosmetic IDs owned (not catalogue price, rarity or number equipped).
- UT performance: persisted `ultimate_match_profiles` records from each UTStatsDAO; matches, results, goals, shots on target, shot accuracy, Rivals rating/wins/matches. Players with no Rivals matches are excluded from Rivals metrics. No shot attempts means exclusion from shot accuracy. Overall UT stats include all persisted modes; card collection remains a separate category.
- Awards: league and season filtered counts, including Ballon d'Or, TOTS, TOTW, MOTM, League Winner, top performers and manager; Rising Star only on Football per Java enum.
- BlockBall Advanced Ranked: separate `stats_ranked` table from Skript syncStatsRankedDB (not substituted for existing players-based leaderboard); shots, clean sheets, hat-tricks, MVPs, best win streak, comeback wins, long passes, per-match records, longest goal/pass, pass accuracy (capped as in Skript). Optional synchronization/table availability must be checked in production. No fast-goal timing or possession/distance/time played metrics published here: units and synchronization should be verified before adding them. No joining or summing distinct data sources with unknown overlap.

All queries read only. The existing API error handler returns an unavailable message for missing MySQL tables/columns. Full-dataset ranking and pagination are preserved. Averages default to 20 matches and require a positive denominator; URLs preserve filters.

## Verification

- `node --experimental-strip-types --test artifacts/api-server/src/lib/leaderboard-explorer.test.mjs`: 187 tests passed on SQLite fixtures (including unsupported metric rejection); not live MySQL.
- `node --test artifacts/next-football/seo/routes.test.mjs`: 5 passed.
- standalone `tsc --noEmit --target es2022 --module node16 --moduleResolution node16 --skipLibCheck artifacts/api-server/src/lib/leaderboard-explorer.ts`: passed.
- 272 TypeScript/TSX/MTS files parsed without syntax errors. Full project typecheck/build and browser runtime remain unverified: npm registry DNS EAI_AGAIN and pnpm unavailable in this environment. No live database connectivity or award recipients verified.
- Before deployment, run `corepack enable`, `pnpm install`, `pnpm build` in the project environment, then smoke-test both Hall of Fame modes and all new categories with real MySQL connections. Do not copy a live DB credential into the website or ZIP.
