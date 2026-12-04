# UI/UX 2.2 — simpler branding and navigation

Based on NextWebsite-UI-UX-Final.zip. No API, database or competitive dashboard changes.

- The homepage now uses a straightforward localised Football in Minecraft heading instead of Two pitches. One network.
- NEXT is the stable site brand. Global desktop links: Football, BlockBall and Network, plus the language selector and Play CTA. Network contains Game modes (existing /compare), Statistics, Hall of Fame, Updates, Vote and social links. The guide remains available from Play, the mobile menu and footer.
- The game-selection cards no longer duplicate the names in image badges or link repeatedly to the comparison. The onboarding journey is kept on the guide, not repeated on the homepage. The mobile menu hides the duplicate mode navigation when open.
- Homepage metadata and static editorial heading updated in all five locales; existing URLs, canonical/hreflang and sitemap retained.

Verification: 5/5 existing SEO tests, TypeScript syntax parsing, isolated Chromium preview of 210 configurations at 320/390/768/1181/1440 px with no horizontal overflow. Preview uses simulated unavailable API data, placeholder icons and partial CSS tooling, not the actual React application. Full dependency install, typecheck/build and production interactions are still unverified. Run `pnpm install` and `pnpm build` with the project's required environment variables before deployment.
