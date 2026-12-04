import { LanguageLinks } from "@/components/discovery";
import { LanguageSelector } from "@/components/language-selector";
import { useGameplay } from "@/components/gameplay-showcase";
import { translate, useLanguage } from "@/i18n";
import { Link, useLocation, useSearch } from "wouter";
import logoPath from "@assets/NEXTLogo2_2_1782769726637.png";
import { Menu, MessageCircle, X, Youtube, ArrowRight, ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { GAME_MODES } from "@/lib/game-modes";
import { getLeagueTheme } from "@/lib/league-theme";
import { useGetSettings } from "@workspace/api-client-react";
import { DISCORD, YOUTUBE } from "../../seo/routes.mjs";

interface LayoutProps { children: React.ReactNode; }
function isSectionActive(location:string,href:string,label:string,search:string) {
  if(label==="Overview") return location===href;
  if(label==="League") return /^\/(football|blockball)\/(main|lower)(\/|$)/.test(location);
  if(label==="Ranked") return location===href || (location===href.replace(/\/ranked$/,"/leaderboards") && new URLSearchParams(search).get("tab")==="ranked");
  if(label==="Leaderboards") return location===href && new URLSearchParams(search).get("tab")!=="ranked";
  if(label==="Player search") return location===href || location.startsWith(href.replace(/\/players$/,"/profile/"));
  return location===href || location.startsWith(href+"/");
}
export function Layout({children}:LayoutProps) {
  useLanguage(); const {labels:l}=useGameplay(); const [location]=useLocation(); const search=useSearch();
  const {data:settings}=useGetSettings(); const [mobileOpen,setMobileOpen]=useState(false);
  const activeMode=GAME_MODES.find(m=>location===m.landingHref||location.startsWith(m.landingHref+"/"));
  const league=location.split("/")[2]==="lower"?"lower":"main";
  const theme=activeMode?getLeagueTheme(activeMode.id,league):undefined;
  const accent=activeMode?.accent??"#b6f34a";
  const discord=settings?.discordUrl||DISCORD;const youtube=settings?.youtubeUrl||YOUTUBE;
  const networkLinks=[[l.compare,"/compare"],[l.stats,"/network-stats"],[l.hall,"/hall-of-fame"],[l.updates,"/updates"],[l.vote,"/vote"]];
  const modeLinks=activeMode?[{label:l.gameplay,href:activeMode.landingHref,active:location===activeMode.landingHref},{label:l.learn,href:`/${activeMode.id}/guide`,active:location===`/${activeMode.id}/guide`},...(activeMode.id==="football"?[{label:l.practice,href:"/football/training",active:location==="/football/training"}]:[]),...activeMode.sections.filter(s=>s.available&&s.label!=="Overview").map(s=>({label:s.label==="UT Global"?"Ultimate Team":translate(s.label),href:s.href,active:isSectionActive(location,s.href,s.label,search)}))]:[];
  useEffect(()=>{setMobileOpen(false)},[location]);
  useEffect(()=>{if(!mobileOpen)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setMobileOpen(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[mobileOpen]);
  return <div className="min-h-[100dvh] flex flex-col bg-background text-foreground dark" style={{...(theme?{"--primary":theme.hsl}:{}),"--nav-accent":accent} as React.CSSProperties}>
    <header className={`gp-header${mobileOpen?" is-mobile-open":""}`}>
      <div className="gp-header-inner container mx-auto px-4">
        <Link href="/" className="gp-nav-brand" aria-label="NEXT Network"><img src={logoPath} alt="NEXT"/><span>NEXT</span></Link>
        <nav className="gp-desktop-nav" aria-label={l.network}>
          {GAME_MODES.filter(m=>m.available).map(m=><Link key={m.id} href={m.landingHref} aria-current={activeMode?.id===m.id?"location":undefined} className={activeMode?.id===m.id?"is-active":""} style={{"--item-accent":m.accent} as React.CSSProperties}>{m.id==="blockball"?"BlockBall":m.shortName}</Link>)}
          <details className="gp-nav-more" key={location}><summary className={networkLinks.some(([,href])=>href===location)?"is-active":""}>{l.network}<ChevronDown size={14}/></summary><div>{networkLinks.map(([label,href])=><Link key={href} href={href} aria-current={location===href?"page":undefined}>{label}</Link>)}<a href={discord} target="_blank" rel="noopener noreferrer">Discord</a><a href={youtube} target="_blank" rel="noopener noreferrer">YouTube</a></div></details>
        </nav>
        <div className="gp-header-actions"><LanguageSelector/><Link href="/how-to-play" aria-current={location==="/how-to-play"?"page":undefined} className="gp-nav-join">{l.play}<ArrowRight size={14}/></Link><button type="button" className="gp-mobile-toggle" aria-label={translate("Toggle navigation")} aria-expanded={mobileOpen} aria-controls="next-mobile-nav" onClick={()=>setMobileOpen(v=>!v)}>{mobileOpen?<X size={23}/>:<Menu size={23}/>}</button></div>
      </div>
      {activeMode&&<nav className="gp-mode-nav container mx-auto px-4" aria-label={`${activeMode.name} · ${l.competition}`}>{modeLinks.map(s=><Link key={s.href} href={s.href} aria-current={s.active?"page":undefined} className={s.active?"is-active":""}>{s.label}</Link>)}</nav>}
      {mobileOpen&&<div id="next-mobile-nav" className="gp-mobile-nav"><nav aria-label={l.network}><p>{l.choose}</p><div className="gp-mobile-grid">{GAME_MODES.filter(m=>m.available).map(m=><Link key={m.id} href={m.landingHref} onClick={()=>setMobileOpen(false)} style={{borderColor:m.accent}}>{m.id==="blockball"?"BlockBall":m.shortName}<ArrowRight size={14}/></Link>)}</div>{activeMode&&<><p>{activeMode.name} / {l.competition}</p><div className="gp-mobile-grid">{modeLinks.map(s=><Link key={s.href} href={s.href} aria-current={s.active?"page":undefined} onClick={()=>setMobileOpen(false)}>{s.label}</Link>)}</div></>}<p>{l.network}</p><div className="gp-mobile-grid"><Link href="/how-to-play" onClick={()=>setMobileOpen(false)} aria-current={location==="/how-to-play"?"page":undefined}>{l.guide}</Link>{networkLinks.map(([label,href])=><Link key={href} href={href} onClick={()=>setMobileOpen(false)} aria-current={location===href?"page":undefined}>{label}</Link>)}<a href={discord} target="_blank" rel="noopener noreferrer">Discord</a><a href={youtube} target="_blank" rel="noopener noreferrer">YouTube</a></div></nav></div>}
    </header>
    <main className="flex-1">{children}</main>
    <footer className="gp-footer"><div className="container mx-auto px-4"><div className="gp-footer-grid">
      <div><Link href="/" className="gp-nav-brand"><img src={logoPath} alt="NEXT"/><span>NEXT</span></Link><p>Minecraft Football &amp; BlockBall</p><div className="gp-socials"><a href={discord} target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/> Discord</a><a href={youtube} target="_blank" rel="noopener noreferrer"><Youtube size={16}/> YouTube</a></div></div>
      {GAME_MODES.filter(m=>m.available).map(m=><nav key={m.id} aria-label={m.name}><h2 style={{color:m.accent}}>{m.name}</h2><Link href={m.landingHref}>{l.gameplay}</Link><Link href={`/${m.id}/guide`}>{l.learn}</Link>{m.sections.filter(s=>s.available&&s.label!=="Overview").map(s=><Link key={s.href} href={s.href}>{s.label==="UT Global"?"Ultimate Team":translate(s.label)}</Link>)}{m.id==="football"&&<Link href="/football/training">{l.practice}</Link>}</nav>)}
      <nav aria-label={l.network}><h2>{l.network}</h2><Link href="/how-to-play">{l.guide}</Link>{networkLinks.map(([label,href])=><Link key={href} href={href}>{label}</Link>)}</nav>
    </div><div className="gp-footer-bottom"><span>{translate("© 2026 NEXT Competitive Network")}</span><LanguageLinks/><Link href="/admin">{translate("Admin")}</Link></div></div></footer>
  </div>;
}
