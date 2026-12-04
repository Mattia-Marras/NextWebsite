import content from './content.mjs';
export const ORIGIN = 'https://www.nextfootball.net';
export const IP = 'play.nextfootball.net';
export const DISCORD = 'https://discord.gg/QEtx8dSBQr';
export const YOUTUBE = 'https://www.youtube.com/@NEXTFootballOfficial';
export const LANGUAGES = Object.keys(content);
export const DIRECTORIES = [
  {name:'TopG',href:'https://topg.org/minecraft-servers/server-684579'},
  {name:'MineRate',href:'https://minerate.net/nextfootball'},
  {name:'Modrinth',href:'https://modrinth.com/server/nextfootball'},
];
export function splitPath(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const match = clean.match(/^\/(en|it|pl|es|de)(?=\/|$)/);
  return {lang:match?.[1] || 'en', path:match ? clean.slice(match[0].length) || '/' : clean};
}
export function localizedPath(lang,path) { return lang === 'en' ? path : `/${lang}${path === '/' ? '' : path}`; }
export function pageFor(lang,path) { const pages=content[lang]?.pages; return pages && Object.hasOwn(pages,path) ? pages[path] : undefined; }
export function localeContent(lang) { return content[lang] || content.en; }
export function isDynamic(path) {
  return path === '/admin' || path === '/profile' ||
    /^\/(?:football\/profile|blockball\/profile|profile)\/[^/]+$/.test(path) ||
    /^\/blockball\/profile\/[^/]+\/(?:overview|ranked|league|ultimate-team|cosmetics|gamebet)$/.test(path) ||
    /^\/football\/(?:main|lower)\/history\/[^/]+$/.test(path) ||
    /^\/blockball\/(?:main|lower)\/overview$/.test(path);
}
export function routeKind(path) { return pageFor('en',path) ? 'public' : isDynamic(path) ? 'dynamic' : 'missing'; }
export function pageFile(lang,path) { return `${lang}/${path === '/' ? 'index' : path.slice(1) + '/index'}.html`; }
export function alternates(path) { return [...LANGUAGES.map(lang=>({lang,href:ORIGIN+localizedPath(lang,path)})),{lang:'x-default',href:ORIGIN+path}]; }
export function seoTitle(lang,path) {
  const page=pageFor(lang,path); if(!page) return 'NEXT Football Network';
  if(path==='/') return `NextFootball – ${page.title}`;
  if(path==='/football') return page.title.replace(/^NEXT Football/,'NextFootball');
  if(path==='/blockball') return page.title.replace(/^NEXT BlockBall/,'NextBlockBall');
  return `${page.title} | NEXT`;
}
export function structuredData(path,lang) {
  const page=pageFor(lang,path); if (!page || page.noindex) return [];
  const url=ORIGIN+localizedPath(lang,path);
  const org={'@type':'Organization','@id':ORIGIN+'/#organization',name:'NEXT Football Network',url:ORIGIN+'/',sameAs:[YOUTUBE,DIRECTORIES[2].href]};
  const data=[org,{'@type':'WebSite','@id':ORIGIN+'/#website',name:'NEXT Football Network',url:ORIGIN+'/',publisher:{'@id':org['@id']}}, {'@type':'WebPage',name:page.title,description:page.description,url,inLanguage:lang,isPartOf:{'@id':ORIGIN+'/#website'}}];
  if(path==='/football'||path==='/blockball')data.push({'@type':'VideoGame',name:path==='/football'?'NEXT Football':'NEXT BlockBall',description:page.description,url,gamePlatform:'Minecraft Java Edition',genre:'Sports',publisher:{'@id':org['@id']}});
  if(path!=='/') {const parent=path.startsWith('/football/')?'/football':path.startsWith('/blockball/')?'/blockball':null; const parts=['/',...(parent?[parent]:[]),path];data.push({'@type':'BreadcrumbList',itemListElement:parts.map((p,i)=>({'@type':'ListItem',position:i+1,name:pageFor(lang,p).title,item:ORIGIN+localizedPath(lang,p)}))});}
  return data.map(item=>({'@context':'https://schema.org',...item}));
}
