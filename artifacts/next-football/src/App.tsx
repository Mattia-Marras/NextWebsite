import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PageMotion } from "@/components/page-motion";
import { Layout } from "@/components/layout";

import { DiscoveryPage, SeoHead, DataPageContext } from "@/components/discovery";
import { routeKind, splitPath } from "../seo/routes.mjs";
import NotFound from "@/pages/not-found";

// Pages
import { Landing } from "@/pages/landing";
import { Home } from "@/pages/home";
import { FootballOverview, BlockballOverview } from "@/pages/mode-overview";
import { LeagueSeasonHistory } from "@/pages/league-season-history";
import { Results } from "@/pages/results";
import { Fixtures } from "@/pages/fixtures";
import { Standings } from "@/pages/standings";
import { Admin } from "@/pages/admin";
import { ProfileSearch } from "@/pages/profile-search";
import { Profile } from "@/pages/profile";
import { FootballLeaderboards } from "@/pages/football-leaderboards";
import { FootballRanked } from "@/pages/football-ranked";
import { UltimateTeam } from "@/pages/ultimate-team";
import { BlockballHome } from "@/pages/blockball-home";
import { BlockballPlayers } from "@/pages/blockball-players";
import { BlockballProfile } from "@/pages/blockball-profile";
import { BlockballLeaderboards } from "@/pages/blockball-leaderboards";
import { BlockballRanked } from "@/pages/blockball-ranked";
import { BlockballUltimateTeam } from "@/pages/blockball-ultimate-team";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function Router() {
  const [location] = useLocation();
  if (routeKind(location.replace(/\/+$/, "") || "/") === "missing") return <Layout><SeoHead/><NotFound/></Layout>;
  return (
    <Layout><SeoHead/><PageMotion>
      <Switch>
        {/* Static routes */}
        <Route path="/" component={Landing} />
        <Route path="/admin" component={Admin} />
        <Route path="/how-to-play" component={DiscoveryPage} />
        <Route path="/football/guide" component={DiscoveryPage} />
        <Route path="/blockball/guide" component={DiscoveryPage} />
        <Route path="/compare" component={DiscoveryPage} />
        <Route path="/network-stats" component={DiscoveryPage} />
        <Route path="/vote" component={DiscoveryPage} />
        <Route path="/football/training" component={DiscoveryPage} />
        <Route path="/hall-of-fame" component={DiscoveryPage} />
        <Route path="/updates" component={DiscoveryPage} />

        {/* NextFootball player routes */}
        <Route path="/football" component={FootballOverview} />

        <Route
          path="/football/players"
          component={ProfileSearch}
        />

        <Route
          path="/football/profile/:uuid"
          component={Profile}
        />

        <Route
          path="/football/ranked"
          component={FootballRanked}
        />

        <Route
          path="/football/leaderboards"
          component={FootballLeaderboards}
        />

        <Route
          path="/football/ultimate-team"
          component={UltimateTeam}
        />

        <Route
          path="/football/:league/history/:season"
          component={LeagueSeasonHistory}
        />

        <Route path="/blockball" component={BlockballOverview} />
        <Route path="/blockball/ranked" component={BlockballRanked} />
        <Route path="/blockball/players" component={BlockballPlayers} />
        <Route path="/blockball/profile/:uuid/:section" component={BlockballProfile} />
        <Route path="/blockball/profile/:uuid" component={BlockballProfile} />
        <Route path="/blockball/leaderboards" component={BlockballLeaderboards} />
        <Route path="/blockball/ultimate-team" component={BlockballUltimateTeam} />
        <Route path="/blockball/:league/:section" component={BlockballHome} />
        <Route path="/blockball/:league" component={BlockballHome} />

        {/* Temporary compatibility routes */}
        <Route
          path="/profile"
          component={ProfileSearch}
        />

        <Route
          path="/profile/:uuid"
          component={Profile}
        />

        {/* Dynamic league routes */}
        <Route
          path="/:server/:league/results"
          component={Results}
        />

        <Route
          path="/:server/:league/fixtures"
          component={Fixtures}
        />

        <Route
          path="/:server/:league/standings"
          component={Standings}
        />

        <Route
          path="/:server/:league"
          component={Home}
        />

        {/* Fallback */}
        <Route component={NotFound} />
      </Switch>
      <DataPageContext/>
    </PageMotion></Layout>
  );
}

function App() {
  const basePath = import.meta.env.BASE_URL.replace(
    /\/$/,
    "",
  );

  const lang = splitPath(window.location.pathname.slice(basePath.length) || "/").lang;
  // Locale-prefixed paths share the existing Wouter route definitions and internal links.
  const localeBase = lang === "en" ? (window.location.pathname.slice(basePath.length).match(/^\/en(?:\/|$)/) ? "/en" : "") : `/${lang}`;
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={basePath + localeBase}>
          <Router />
        </WouterRouter>

        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
