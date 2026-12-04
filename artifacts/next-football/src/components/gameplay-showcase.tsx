import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, Play, Target, Footprints, Trophy, Goal, Film, Layers, Shield, Mouse, CircleDot, Hammer, Zap } from "lucide-react";
import { useLanguage } from "@/i18n";
import { gameplayContent, gameplayFor, type Mode } from "../../seo/gameplay.mjs";
import { YOUTUBE } from "../../seo/routes.mjs";
import { useGetSettings } from "@workspace/api-client-react";

export function useGameplay() { const {language}=useLanguage(); return gameplayContent(language); }
const name = (mode:Mode) => mode === "football" ? "NEXT Football" : "NEXT BlockBall";
const icons = {football:[Target,Footprints,Zap,Goal,CircleDot,Film],blockball:[Mouse,Shield,Trophy,CircleDot,Hammer,Layers]};

// The arena is an original editorial illustration, not recorded gameplay.
export { ArenaArtwork as GameplayPitch } from "./arena-artwork";
import { ArenaArtwork as GameplayPitch } from "./arena-artwork";

export function GameplayShowcase({mode,compact=false,initialScene=0}:{mode:Mode;compact?:boolean;initialScene?:number}) {
  const {language}=useLanguage();const c=gameplayContent(language);const entries=gameplayFor(language,mode);const [selected,setSelected]=useState(Math.min(5,Math.max(0,initialScene)));
  const {data:settings}=useGetSettings();
  const [location]=useLocation();
  const item=entries[selected]??entries[0]; const Icon=icons[mode][selected];
  return <section className={`gp-showcase gp-${mode}`} aria-label={`${name(mode)} · ${c.labels.gameplay}`}>
    <div className="gp-section-head"><div><p className="next-kicker">{name(mode)}</p><h2>{c.labels.gameplay}</h2></div>{location!==`/${mode}/guide`&&<Link className="gp-text-link" href={`/${mode}/guide`}>{c.labels.learn}<ArrowRight size={16}/></Link>}</div>
    <div className="gp-showcase-grid">
      <div className="gp-play-visual"><GameplayPitch mode={mode} scene={selected}/><div className="gp-visual-caption">{c.labels.illustration}</div><div className="gp-scene-copy" aria-live="polite"><Icon size={22}/><div><h3>{item[0]}</h3><p>{item[1]}</p></div></div></div>
      <div className="gp-mechanics" role="group" aria-label={c.labels.gameplay}>{entries.map(([title,desc],i)=>{const Feature=icons[mode][i];return <button key={i} type="button" className={`gp-mechanic ${selected===i?"is-selected":""}`} aria-pressed={selected===i} onClick={()=>setSelected(i)}><Feature size={19}/><span><strong>{title}</strong>{!compact&&<small>{desc}</small>}</span><ArrowRight size={15}/></button>})}</div>
    </div>
    <div className="gp-media-row">{mode==="football"&&<a className="gp-media-card" href="https://www.youtube.com/watch?v=wCDKiqCYyK0" target="_blank" rel="noopener noreferrer"><span className="gp-media-play"><Play size={23}/></span><span><small>NEXT Football · Ranked gameplay</small><strong>{c.labels.watch}</strong><small>30 min · 2025</small></span><ArrowRight size={18}/></a>}<a className="gp-watch" href={settings?.youtubeUrl || YOUTUBE} target="_blank" rel="noopener noreferrer"><Play size={16}/>YouTube · NEXT Football Network<ArrowRight size={16}/></a></div>
  </section>;
}

export function GameChoice() {
  const c=useGameplay();
  return <section className="gp-choice"><div className="gp-section-head"><h2>{c.labels.choose}</h2></div><div className="gp-choice-grid">{(["football","blockball"] as const).map((mode,i)=><article key={mode} className={`gp-choice-card gp-${mode}`}><Link href={`/${mode}`} className="gp-choice-visual" aria-label={name(mode)}><GameplayPitch mode={mode} cover closeup scene={i}/></Link><div className="gp-choice-body"><h3>{name(mode)}</h3><p>{c.intro[i]}</p><div className="gp-tags">{(mode==="football"?["Ranked","Training","Heatseeker","Ultimate Team"]:["Ranked","League","Volleyball","Ultimate Team"]).map(tag=><span key={tag}>{tag}</span>)}</div><Link className="gp-primary-link" href={`/${mode}`}>{c.labels.gameplay}<ArrowRight size={18}/></Link></div></article>)}</div><p className="gp-visual-note">{c.labels.illustration}</p></section>;
}

export function PlayerJourney(){const c=useGameplay();return <section className="gp-journey"><div className="gp-section-head"><h2>{c.labels.journey}</h2></div><div className="gp-journey-grid">{[[c.labels.first,"/how-to-play"],[c.labels.practice,"/football/training"],[c.labels.compete,"/compare"],[c.labels.progress,"/network-stats"]].map(([label,href],i)=><Link key={href} href={href}><span>0{i+1}</span><strong>{label}</strong><ArrowRight size={18}/></Link>)}</div></section>}
