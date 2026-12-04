import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, cp, readFile, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {LANGUAGES,localeContent,splitPath,localizedPath,pageFor,pageFile,routeKind,alternates,structuredData,ORIGIN} from './routes.mjs';
const english=Object.keys(localeContent('en').pages);
test('all five locales have the same valid public routes and no broken editorial links',()=>{
 for(const lang of LANGUAGES){
  const pages=localeContent(lang).pages;
  assert.deepEqual(Object.keys(pages),english);
  for(const [route,page] of Object.entries(pages)){
   assert.equal(routeKind(route),'public');assert.deepEqual(splitPath(localizedPath(lang,route)),{lang,path:route});
   assert.ok(page.title && page.description);
   for(const link of page.links) assert.ok(pageFor(lang,link),`${route} -> ${link}`);
  }
  assert.equal(new Set(Object.values(pages).map(p=>p.title)).size,english.length);
 }
});
test('legacy and dynamic routes still resolve without indexing arbitrary URLs',()=>{
 for(const route of ['/admin','/profile','/profile/abc','/football/profile/abc','/blockball/profile/abc/ranked','/blockball/profile/abc/ultimate-team','/blockball/main/overview','/football/main/history/S3'])assert.equal(routeKind(route),'dynamic');
 for(const route of ['/fake','/football/unknown','/football/main/nonexistent','/blockball/profile/abc/unknown','/api/unknown','/constructor','/../../foo','/football/main/history']) assert.equal(routeKind(route),'missing');
 assert.deepEqual(splitPath('/pl/football/'),{lang:'pl',path:'/football'});
 assert.equal(localizedPath('en',splitPath('/en/football/').path),'/football');
});
test('canonical language alternatives and schema are coherent',()=>{
 for(const route of english){
  for(const alt of alternates(route)){assert.ok(alt.href.startsWith(ORIGIN));assert.equal(splitPath(new URL(alt.href).pathname).path,route);}
  for(const lang of LANGUAGES){const page=pageFor(lang,route);const schema=structuredData(route,lang);assert.equal(schema.length===0,!!page.noindex);if(!page.noindex)assert.ok(schema.some(v=>v['@type']==='WebPage' && v.url===ORIGIN+localizedPath(lang,route)));}
 }
});
test('generator produces actual HTML, sitemap and noindex fallbacks from a built-template fixture',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'nextseo-'));
 try {
  const here=path.dirname(fileURLToPath(import.meta.url));await cp(here,path.join(dir,'seo'),{recursive:true});
  await mkdir(path.join(dir,'dist/public'),{recursive:true});
  const source=await readFile(path.join(here,'../index.html'),'utf8');
  // Use the real template with a simulated compiled asset; no Vite dependency is needed for this test.
  await writeFile(path.join(dir,'dist/public/index.html'),source.replace('/src/main.tsx','/assets/main-test.js'));
  execFileSync(process.execPath,[path.join(dir,'seo/generate.mjs')]);
  const read=(lang,route)=>readFile(path.join(dir,'dist/seo',pageFile(lang,route)),'utf8');
  const xml=await readFile(path.join(dir,'dist/public/sitemap.xml'),'utf8');
  let indexed=0;
  for(const lang of LANGUAGES)for(const route of english){
   const page=pageFor(lang,route),html=await read(lang,route),url=ORIGIN+localizedPath(lang,route);
   assert.match(html,new RegExp(`<html lang="${lang}">`));
   assert.equal((html.match(/<title>/g)||[]).length,1);
   assert.equal((html.match(/name="description"/g)||[]).length,1);
   assert.ok(html.includes('/assets/main-test.js'));
   assert.ok(html.includes('<div id="root"><main'));
   if(page.noindex){assert.ok(html.includes('noindex, follow'));assert.ok(!html.includes('rel="canonical"'));assert.ok(!xml.includes(`<loc>${url}</loc>`));}
   else{indexed++;assert.ok(html.includes(`rel="canonical" href="${url}"`));assert.equal((html.match(/hreflang=/g)||[]).length,6);assert.ok(xml.includes(`<loc>${url}</loc>`));}
  }
  assert.equal((xml.match(/<loc>/g)||[]).length,indexed);
  assert.match(await read('pl','/football/guide'),/Naucz się gry/);
  assert.match(await read('en','/blockball'),/Minecraft BlockBall Server/);
  assert.match(await read('en','/football'),/Aim &amp; shoot/);
  assert.match(await read('pl','/blockball/guide'),/Kontakt z piłką/);
  assert.match(await read('en','/football'),/wCDKiqCYyK0/);
  assert.doesNotMatch(await read('en','/blockball'),/wCDKiqCYyK0/);
  for(const lang of LANGUAGES)for(const kind of ['dynamic','missing']){
    const html=await readFile(path.join(dir,'dist/seo',lang,`_${kind}.html`),'utf8');assert.ok(html.includes('noindex, follow'));assert.ok(!html.includes('rel="canonical"'));if(kind==='missing')assert.match(html,/404 – Page not found/);
  }
 } finally {await rm(dir,{recursive:true,force:true});}
});

test('gameplay editorial sources have matching languages, valid route coverage and distinct modes',async()=>{
 const {gameplayContent,gameplayFor,gameplayModes}=await import('./gameplay.mjs');
 for(const lang of LANGUAGES){const c=gameplayContent(lang);assert.equal(c.ui.length,22);assert.equal(c.hero.length,3);assert.equal(c.intro.length,2);for(const mode of ['football','blockball']){const f=gameplayFor(lang,mode);assert.equal(f.length,6);assert.ok(f.every(v=>v.length===2&&v.every(s=>typeof s==='string'&&s.length>3)));}assert.notDeepEqual(c.fb,c.bb);}
 assert.deepEqual(gameplayModes('/compare'),['football','blockball']);assert.deepEqual(gameplayModes('/blockball/guide'),['blockball']);assert.deepEqual(gameplayModes('/football/training'),['football']);assert.deepEqual(gameplayModes('/football/ranked'),[]);
});
