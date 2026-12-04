import { LeaderboardExplorer } from "@/pages/leaderboard-explorer";
import { GameChoice, GameplayShowcase, PlayerJourney } from "@/components/gameplay-showcase";
import { useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Copy, Check, Youtube, MessageCircle } from "lucide-react";
import { useGetSettings } from "@workspace/api-client-react";
import { useLanguage, numberFormatter, translate } from "@/i18n";
import { getRankedLeaderboard } from "@/lib/nextfb-api";
import { getBlockballRankedCount } from "@/lib/blockball-api";
import { IP, DISCORD, YOUTUBE, ORIGIN, DIRECTORIES, LANGUAGES, localeContent, localizedPath, pageFor, alternates, structuredData, routeKind, seoTitle } from "../../seo/routes.mjs";

export function SeoHead() {
  const [path] = useLocation();
  const { language } = useLanguage();
  useEffect(() => {
    const route = path.replace(/\/+$/, "") || "/";
    const page = pageFor(language, route);
    const indexable = !!page && !page.noindex;
    const title = page ? seoTitle(language,route) : routeKind(route) === "missing" ? "404 | NEXT Football" : "NEXT Football Network";
    const description = page?.description ?? "NEXT Football and BlockBall competitive Minecraft network.";
    const url = ORIGIN + localizedPath(language, route);
    document.title = title;
    function meta(attr: "name" | "property", key: string, value: string) {
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!element) { element = document.createElement("meta"); element.setAttribute(attr, key); document.head.append(element); }
      element.content = value;
    }
    meta("name", "description", description);
    meta("name", "robots", indexable ? "index, follow" : "noindex, follow");
    meta("property", "og:title", title); meta("property", "og:description", description); meta("property", "og:url", url);
    meta("name", "twitter:title", title); meta("name", "twitter:description", description);
    document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang], #next-structured-data').forEach(el => el.remove());
    if (indexable) {
      const canonical = document.createElement("link"); canonical.rel = "canonical"; canonical.href = url; document.head.append(canonical);
      for (const alt of alternates(route)) { const link = document.createElement("link"); link.rel = "alternate"; link.hreflang = alt.lang; link.href = alt.href; document.head.append(link); }
      const schema = document.createElement("script"); schema.type = "application/ld+json"; schema.id = "next-structured-data"; schema.textContent = JSON.stringify(structuredData(route, language)); document.head.append(schema);
    }
  }, [path, language]);
  return null;
}

export function useDiscovery(path: string) { const {language} = useLanguage(); return {page: pageFor(language,path), ...localeContent(language),language}; }

export function JoinNetwork({ compact = false }: { compact?: boolean }) {
  const { ui, steps } = useDiscovery("/how-to-play");
  const { data: settings } = useGetSettings();
  const ip = settings?.minecraftIp || IP;
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(ip); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setCopied(false); } // The address stays selectable if clipboard access is denied.
  }
  return <section className={`next-join-panel ${compact?"gp-join-compact":""}`}>
    {!compact && <h2>{ui.join}</h2>}
    <div className="next-ip-line"><div><small>{ui.address}</small><strong className="select-all">{ip}</strong></div><button type="button" onClick={copy} aria-live="polite">{copied ? <Check size={16}/> : <Copy size={16}/>} {copied ? ui.copied : ui.copy}</button></div>
    {!compact && <ol>{steps.map(step=><li key={step}>{step}</li>)}</ol>}
    <div className="next-discovery-actions">{!compact&&<Link href="/how-to-play">{ui.join}<ArrowRight size={14}/></Link>}<a href={settings?.discordUrl || DISCORD} target="_blank" rel="noopener noreferrer"><MessageCircle size={14}/>{ui.community}</a><a href={settings?.youtubeUrl || YOUTUBE} target="_blank" rel="noopener noreferrer"><Youtube size={14}/>{ui.watch}</a></div>
  </section>;
}

export function RelatedPages({ path }: { path: string }) {
  const { page, pages, ui } = useDiscovery(path);
  if (!page) return null;
  return <section className="next-discovery-links"><h2>{ui.more}</h2><div className="next-overview-links">{page.links.map(href=><Link key={href} href={href}>{pages[href]?.title ?? href}<ArrowRight size={16}/></Link>)}</div></section>;
}

export function DataPageContext() {
  const [path] = useLocation();
  const {page} = useDiscovery(path);
  if (page?.kind !== "data") return null;
  return <section className="container mx-auto px-4 py-8 next-discovery-context"><h2>{page.title}</h2><p>{page.description}</p><RelatedPages path={path}/></section>;
}

export function LanguageLinks() {
  const [path] = useLocation();
  const {language} = useLanguage();
  // Ordinary anchors expose localized URLs to crawlers and reload the router with its new base.
  return <nav aria-label="Language" className="flex flex-wrap gap-3">{LANGUAGES.map(lang=><a key={lang} href={localizedPath(lang,path)} hrefLang={lang} lang={lang} aria-current={lang===language ? "true" : undefined} className="hover:text-white">{lang.toUpperCase()}</a>)}</nav>;
}

function NetworkNumbers() {
  const {ui} = useDiscovery("/network-stats");
  const football = useQuery({queryKey:["discovery","football-ranked-total"],queryFn:()=>getRankedLeaderboard({limit:1,offset:0},true),staleTime:60_000});
  const blockball = useQuery({queryKey:["discovery","blockball-ranked-total"],queryFn:getBlockballRankedCount,staleTime:60_000});
  const count = (value:unknown, pending:boolean) => pending ? "…" : typeof value === "number" && Number.isFinite(value) ? numberFormatter().format(value) : ui.unavailable;
  return <section className="next-discovery-context"><div className="grid gap-3 sm:grid-cols-2">{[["NEXT Football",count(football.data?.total,football.isLoading)],["NEXT BlockBall",count(blockball.data?.total,blockball.isLoading)]].map(([label,value])=><div key={label} className="surface-panel p-5"><p>{label} · {ui.entries}</p><strong className="text-3xl font-bold">{value}</strong></div>)}</div><p>{ui.counts}</p></section>;
}

export function NetworkStatus() {
  const {ui} = useDiscovery("/");
  const status = useQuery({queryKey:["discovery","network-status"],queryFn:async()=>{const r=await fetch("/api/public-network-status"); if(!r.ok) throw new Error("Unavailable"); return await r.json() as {online:number|null;checkedAt:string};},staleTime:60_000,refetchInterval:60_000,retry:false});
  return <p className="next-network-status" aria-live="polite"><span className={typeof status.data?.online === "number" ? "next-status-dot" : "next-status-dot muted"}/>{ui.online}: {status.isLoading ? "…" : typeof status.data?.online === "number" ? numberFormatter().format(status.data.online) : ui.unavailable}</p>;
}

function HallOfFame() {
  const search = useSearch();
  const mode = new URLSearchParams(search).get("mode") === "blockball" ? "blockball" : "football";
  return <section className="space-y-4" aria-label={translate("Hall of Fame")}>
    <nav className="next-section-nav" aria-label={translate("Game mode")}>
      {(["football","blockball"] as const).map(game=><Link key={game} href={`/hall-of-fame?mode=${game}`} aria-current={mode===game?"page":undefined}>{game==="football"?"NEXT Football":"NEXT BlockBall"}</Link>)}
    </nav>
    <LeaderboardExplorer mode={mode} hall />
  </section>;
}

export function DiscoveryPage() {
  const [path] = useLocation();
  const {page,ui} = useDiscovery(path);
  if (!page) return null;
  const showJoin = !["/vote","/hall-of-fame","/updates","/network-stats"].includes(path);
  return <div className={`next-editorial next-discovery-page gp-discovery container mx-auto px-4 py-12 ${path.startsWith("/blockball")?"next-blockball gp-blockball":path.startsWith("/football")?"next-football gp-football":""}`}>
    <div className="next-discovery-hero"><p className="next-kicker">NEXT / {path.startsWith("/blockball")?"BlockBall":path.startsWith("/football")?"Football":"Network"}</p><h1>{page.title}</h1><p>{page.description}</p></div>
    {path==="/compare" && <><GameChoice/><GameplayShowcase mode="football" compact/><GameplayShowcase mode="blockball" compact/></>}
    {path==="/football/guide" && <GameplayShowcase mode="football"/>}
    {path==="/blockball/guide" && <GameplayShowcase mode="blockball"/>}
    {path==="/football/training" && <GameplayShowcase key="training" mode="football" compact initialScene={3}/>}
    {path==="/how-to-play" && <><JoinNetwork/><PlayerJourney/><GameChoice/></>}
    {!!page.sections?.length && <div className="gp-guide-grid">{page.sections.map((section,i)=><article key={section.heading} className="gp-guide-card"><span className="gp-guide-number">{String(i+1).padStart(2,"0")}</span><h2>{section.heading}</h2><p>{section.text}</p></article>)}</div>}
    {showJoin && path!=="/how-to-play" && <JoinNetwork/>}
    {path==="/hall-of-fame" && <HallOfFame/>}
    {path==="/network-stats" && <><NetworkStatus/><NetworkNumbers/></>}
    {path==="/vote" && <section className="next-discovery-links"><h2>{ui.lists}</h2><div className="next-overview-links">{DIRECTORIES.map(dir=><a key={dir.name} href={dir.href} target="_blank" rel="noopener noreferrer">{dir.name}<ArrowRight size={16}/></a>)}</div></section>}
    {path==="/updates" && <div className="next-discovery-actions"><a href={DISCORD} target="_blank" rel="noopener noreferrer">{ui.community}<ArrowRight size={16}/></a><a href={YOUTUBE} target="_blank" rel="noopener noreferrer">{ui.watch}<Youtube size={16}/></a></div>}
    <RelatedPages path={path}/>
  </div>;
}
