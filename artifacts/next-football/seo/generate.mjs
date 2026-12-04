import {gameplayContent,gameplayFor,gameplayModes} from "./gameplay.mjs";
import {readFile, writeFile, mkdir, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ORIGIN,IP,DISCORD,YOUTUBE,DIRECTORIES,LANGUAGES,localeContent,localizedPath,pageFile,pageFor,alternates,structuredData,seoTitle} from './routes.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dist=path.resolve(root,'dist/public');
const seo=path.resolve(root,'dist/seo');
const template=await readFile(path.join(dist,'index.html'),'utf8');
if(!/<!-- NEXT_SEO_START -->[\s\S]*?<!-- NEXT_SEO_END -->/.test(template) || !template.includes('<div id="root"></div>')) throw new Error('SEO insertion markers are missing: run a fresh Vite build first.');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(href,text)=>`<a href="${esc(href)}">${esc(text)}</a>`;
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');
function render(lang,route,mode='public') {
  const {ui,steps}=localeContent(lang), page=mode==='public'?pageFor(lang,route):undefined;
  const indexable=mode==='public'&&page&&!page.noindex;
  const title=page?seoTitle(lang,route):(mode==='missing'?'404 | NEXT Football':'NEXT Football Network');
  const desc=page?.description||'NEXT Football and BlockBall competitive Minecraft network.';
  const url=ORIGIN+localizedPath(lang,route);
  const meta=`<title>${esc(title)}</title>\n<meta name="description" content="${esc(desc)}">\n<meta name="robots" content="${indexable?'index, follow':'noindex, follow'}">\n<meta property="og:title" content="${esc(title)}">\n<meta property="og:description" content="${esc(desc)}">\n<meta property="og:url" content="${esc(url)}">\n<meta name="twitter:title" content="${esc(title)}">\n<meta name="twitter:description" content="${esc(desc)}">`+(indexable?`\n<link rel="canonical" href="${esc(url)}">\n${alternates(route).map(x=>`<link rel="alternate" hreflang="${esc(x.lang)}" href="${esc(x.href)}">`).join('\n')}\n<script id="next-structured-data" type="application/ld+json">${json(structuredData(route,lang))}</script>`:'');
  const c=gameplayContent(lang);
  const modes=page?gameplayModes(route):[];
  const gameplay=modes.map(mode=>`<section class="static-game static-${mode}"><p class="static-kicker">NEXT ${mode==='football'?'Football':'BlockBall'}</p><h2>${esc(c.labels.gameplay)}</h2><p>${esc(c.intro[mode==='football'?0:1])}</p><div class="static-mechanics">${(route==='/'?[]:gameplayFor(lang,mode)).map(([title,desc],i)=>`<article><small>0${i+1}</small><h3>${esc(title)}</h3><p>${esc(desc)}</p></article>`).join('')}</div><p>${a(localizedPath(lang,`/${mode}/guide`),c.labels.learn)} · ${a(mode==='football'?'https://www.youtube.com/watch?v=wCDKiqCYyK0':YOUTUBE,c.labels.watch)}</p></section>`).join('');
  const intro=page?`<h1>${esc(route==='/'?c.hero[0]:page.title)}</h1><p>${esc(desc)}</p>`:`<h1>${mode==='missing'?'404 – Page not found':'NEXT Football Network'}</h1>`;
  const join=page?.kind==='marketing'&&!['/vote','/hall-of-fame','/updates','/network-stats'].includes(route)?`<h2>${esc(ui.join)}</h2><p>${esc(ui.address)}: <strong>${IP}</strong></p><ol>${steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:'';
  const sections=(page?.sections||[]).map(section=>`<section><h2>${esc(section.heading)}</h2><p>${esc(section.text)}</p></section>`).join('');
  const links=(page?.links||['/','/football','/blockball']).map(p=>a(localizedPath(lang,p),pageFor(lang,p)?.title||p));
  const external=route==='/vote'?DIRECTORIES.map(x=>a(x.href,x.name)):route==='/updates'?[a(DISCORD,ui.community),a(YOUTUBE,ui.watch)]:[];
  const langs=LANGUAGES.map(l=>a(localizedPath(l,page?route:'/'),l.toUpperCase()));
  const body=`<main class="next-static-shell"><nav aria-label="NEXT">${['/','/football','/blockball','/how-to-play'].map(p=>a(localizedPath(lang,p),pageFor(lang,p).title)).join(' · ')}</nav>${intro}${join}${gameplay}${sections}<h2>${esc(ui.more)}</h2><ul>${[...links,...external].map(l=>`<li>${l}</li>`).join('')}</ul><p>${a(DISCORD,ui.community)} · ${a(YOUTUBE,ui.watch)}</p><nav aria-label="Language">${langs.join(' · ')}</nav></main>`;
  // These are static editorial sections shared with React, not a crawler-only variant.
  const style='<style>.next-static-shell{max-width:1120px;margin:0 auto;padding:32px 20px;color:#e8edf1;background:#0c1419;font:16px/1.65 system-ui,sans-serif;min-height:100vh}.next-static-shell h1{font-size:clamp(28px,5vw,52px);line-height:1.15;font-weight:800;margin:32px 0 16px}.next-static-shell h2{font-size:24px;margin-top:24px}.next-static-shell h3{font-size:17px;font-weight:700;margin:5px 0}.next-static-shell a{color:var(--static-accent,#b6f34a);text-decoration:underline;text-underline-offset:3px}.next-static-shell li{margin:8px 0}.next-static-shell ul,.next-static-shell ol{padding-left:24px;list-style:revert}.static-game{--static-accent:#b6f34a;margin:26px 0;padding:20px;border:1px solid #ffffff22;border-radius:10px;background:#14211e}.static-blockball{--static-accent:#59c9ff;background:#132631}.static-kicker,.static-mechanics small{font-weight:750;color:var(--static-accent);font-size:12px}.static-game h2{margin:4px 0 12px}.static-mechanics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0}.static-mechanics article{border:1px solid #ffffff1a;border-radius:7px;padding:13px;background:#0b141a}.static-mechanics p{font-size:14px;color:#bac7cb;line-height:1.55}.next-static-shell nav{overflow-wrap:anywhere}@media(max-width:750px){.static-mechanics{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:480px){.static-mechanics{grid-template-columns:1fr}.static-game{padding:14px}}body:has(.next-static-shell){background:#0c1419}</style>';
  return template.replace(/<html lang="[^"]*">/,`<html lang="${lang}">`).replace(/<!-- NEXT_SEO_START -->[\s\S]*?<!-- NEXT_SEO_END -->/,()=>meta+style).replace('<div id="root"></div>',()=>`<div id="root">${body}</div>`);
}
await rm(seo,{recursive:true,force:true});
const sitemap=[];
for(const lang of LANGUAGES){
  for(const [route,page] of Object.entries(localeContent(lang).pages)){
    const dest=path.join(seo,pageFile(lang,route)); await mkdir(path.dirname(dest),{recursive:true}); await writeFile(dest,render(lang,route));
    if(!page.noindex)sitemap.push(`<url><loc>${esc(ORIGIN+localizedPath(lang,route))}</loc>${alternates(route).map(x=>`<xhtml:link rel="alternate" hreflang="${x.lang}" href="${esc(x.href)}"/>`).join('')}</url>`);
  }
  for(const kind of ['dynamic','missing'])await writeFile(path.join(seo,lang,`_${kind}.html`),render(lang,'/',kind).replace(/<title>[^<]*<\/title>/,`<title>${kind==='missing'?'404 | NEXT':'NEXT Football Network'}</title>`));
}
await writeFile(path.join(dist,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemap.join('\n')}\n</urlset>\n`);
// Root file for static preview/deploy. Express chooses the route-specific files in dist/seo.
await writeFile(path.join(dist,'index.html'),render('en','/'));
console.log(`Generated ${sitemap.length} indexable URLs and localized HTML snapshots.`);
