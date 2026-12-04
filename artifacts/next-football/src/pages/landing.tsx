import { NetworkStatus, useDiscovery } from "@/components/discovery";
import { numberFormatter, translate, useLanguage } from "@/i18n";
import { Link } from "wouter";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, Copy, Server, Youtube } from "lucide-react";
import logoPath from "@assets/NEXTLogo2_2_1782769726637.png";
import { useGetSettings } from "@workspace/api-client-react";
import { GameChoice, GameplayPitch, useGameplay } from "@/components/gameplay-showcase";
import { getRankedLeaderboard } from "@/lib/nextfb-api";
import { getBlockballRanked } from "@/lib/blockball-api";
function CopyServerIp({ ip }: { ip: string }) {
  const c = useGameplay();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const copyIp = async () => {
    try {
      await navigator.clipboard.writeText(ip);
      setCopyError(false);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError(true);
    }
  };

  return (
    <button type="button" onClick={copyIp} className="group flex min-h-14 w-full items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 text-left transition hover:border-[#39ff14]/45 hover:bg-white/[0.04]" aria-label={translate("Copy Minecraft server IP {0}", [ip])}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#39ff14]/25 bg-[#39ff14]/10 text-[#39ff14]"><Server className="h-4 w-4" /></span>
      <span className="min-w-0 flex-1"><span className="block font-display text-[9px] uppercase tracking-[0.2em] text-muted-foreground">{c.labels.ip}</span><span className="mt-0.5 block select-text truncate font-mono text-sm font-semibold text-white sm:text-base">{ip}</span></span>
      <span aria-live="polite" className="flex items-center gap-2 font-display text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground transition group-hover:text-[#39ff14]">{copyError ? translate("Select IP to copy") : copied ? translate("Copied") : translate("Copy")}{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</span>
    </button>
  );
}

function CompetitionDesk() {
  useLanguage();
  const football = useQuery({queryKey:["network-desk-football"],queryFn:()=>getRankedLeaderboard({limit:3,offset:0})});
  const blockball = useQuery({queryKey:["network-desk-blockball"],queryFn:getBlockballRanked});
  const boards = [
    {mode:"football",name:"Football",query:football,rows:(football.data?.data ?? []).map(p=>({name:p.username?.trim() || "Player",mmr:p.mmr,uuid:p.uuid}))},
    {mode:"blockball",name:"BlockBall",query:blockball,rows:(blockball.data?.leaderboard ?? []).slice(0,3).map((p:any)=>({name:p.name,mmr:p.mmr,uuid:p.uuid}))},
  ];
  return <section className="next-desk container mx-auto px-4 py-12"><div className="next-section-heading"><div><p className="next-kicker">{translate("Ranked / Current standings")}</p><h2>{translate("At the top of NEXT.")}</h2></div><p>{translate("The current leaders in each game.")}</p></div><div className="grid gap-8 md:grid-cols-2">{boards.map(board=><div key={board.mode} className={`next-leader-table next-${board.mode}`}><div className="flex items-center justify-between border-b border-white/15 py-4"><h3 className="font-display text-xl font-bold uppercase">{board.name}</h3><Link href={`/${board.mode}/ranked`} className="next-text-link">{translate("Full ladder ")}<ArrowRight size={14}/></Link></div>{board.query.isLoading ? <p role="status" className="py-8 text-sm text-muted-foreground">{translate("Loading standings…")}</p> : board.query.isError ? <p className="py-8 text-sm text-muted-foreground">{translate("Standings are temporarily unavailable.")}</p> : board.rows.length ? board.rows.map((player:{name:string;mmr:number;uuid?:string},index:number)=><div key={index} className="next-leader-row"><span className="next-place">{String(index+1).padStart(2,"0")}</span><span className="truncate font-semibold">{player.uuid ? <Link className="hover:underline underline-offset-4" href={`/${board.mode}/profile/${encodeURIComponent(player.uuid)}`}>{player.name}</Link> : player.name}</span><span className="font-mono text-sm">{numberFormatter("en-US").format(player.mmr)} <small className="text-muted-foreground">{translate("MMR")}</small></span></div>) : <p className="py-8 text-sm text-muted-foreground">{translate("No Ranked standings recorded yet.")}</p>}</div>)}</div></section>;
}

export function Landing() {
  useLanguage();
  const { page } = useDiscovery("/");
  const c = useGameplay();
  const { data: settings } = useGetSettings();
  const ip = settings?.minecraftIp || "play.nextfootball.net";
  const discord = settings?.discordUrl || "https://discord.gg/QEtx8dSBQr";
  const youtube = settings?.youtubeUrl || "https://www.youtube.com/@NEXTFootballOfficial";
  return <div className="next-editorial gp-home page-reveal">
    <section className="gp-hero container mx-auto px-4">
      <div className="gp-hero-copy"><h1>{c.hero[0]}</h1><p className="gp-hero-description">{page?.description}</p>
        <div className="gp-hero-join"><CopyServerIp ip={ip}/><NetworkStatus/></div>
        <div className="gp-hero-actions"><Link className="gp-primary-link" href="/how-to-play">{c.labels.play}<ArrowRight size={18}/></Link><a className="gp-secondary-link" href={youtube} target="_blank" rel="noopener noreferrer"><Youtube size={18}/>{c.labels.watch}</a></div>
      </div>
      <div className="gp-hero-art"><div className="gp-hero-brand"><img src={logoPath} alt="NEXT"/><div className="gp-arena-modes"><span><i/> FOOTBALL</span><span><i/> BLOCKBALL</span></div></div><div className="gp-hero-arena"><GameplayPitch mode="football" network cover/></div><div className="gp-hero-art-caption"><span>{c.labels.illustration}</span></div></div>
    </section>
    <div className="container mx-auto px-4 gp-content-stack"><GameChoice/></div>
    <CompetitionDesk/>
    <section className="container mx-auto px-4 pb-16"><div className="next-community"><div><p className="next-kicker">{translate("Off the pitch")}</p><h2>{translate("Find your teammates.")}</h2><p>{translate("Ask the community about joining, follow announcements and meet other players on Discord.")}</p></div><a href={discord} target="_blank" rel="noopener noreferrer" className="next-solid-link">{translate("Join the community ")}<ArrowRight size={18}/></a></div></section>
  </div>;
}
