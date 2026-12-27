import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
const cwd=process.cwd();
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
const files=await Promise.all(['robots','locaties','scenarios'].map(async n=>JSON.parse(await fs.readFile(path.join(cwd,'data',n+'.json'),'utf8'))));
const [robots,locaties,scenarios]=files;
for(const list of files)assert.equal(new Set(list.map(x=>x.id)).size,list.length,'unieke ids');
for(const r of robots){await fs.access(r.afbeelding);for(const rel of r.relaties)assert(robots.some(x=>x.id===rel))}
for(const l of locaties){await fs.access(l.afbeelding);assert(l.positie.x>=14&&l.positie.x<=86&&l.positie.y>=24&&l.positie.y<=80);assert(robots.some(r=>r.id===l.robotId));for(const id of l.scenarioIds)assert(scenarios.some(s=>s.id===id));}
for(const s of scenarios){assert(locaties.some(l=>l.id===s.locatieId));assert.equal(new Set(s.nodes.map(n=>n.id)).size,s.nodes.length);const queue=[s.startNode],seen=new Set();while(queue.length){const id=queue.pop();if(seen.has(id))continue;seen.add(id);const node=s.nodes.find(n=>n.id===id);assert(node,'node bestaat: '+id);assert(robots.some(r=>r.id===node.spreker));const next=[...(node.nextNode?[node.nextNode]:[]),...(node.keuzes||[]).map(c=>c.nextNode)];assert(next.length||node.type==='end','geen doodlopend punt');queue.push(...next)}assert.equal(seen.size,s.nodes.length);assert([...seen].some(id=>s.nodes.find(n=>n.id===id).type==='end'))}
console.log('PASS data: unieke IDs, verwijzingen, afbeeldingen, alle nodes bereikbaar');
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
const errors=[];
async function newPage(viewport){const c=await browser.newContext({viewport,acceptDownloads:true});const p=await c.newPage();p.on('pageerror',e=>errors.push('JS: '+e.message));p.on('console',m=>{if(m.type()==='error')errors.push('Console: '+m.text())});p.on('response',r=>{if(r.status()>=400)errors.push('HTTP: '+r.status()+' '+r.url())});return [c,p]}
async function nav(p,file){await p.goto(base+file);await p.locator('header .brand').waitFor();await p.locator('h1').waitFor()}
async function layout(p,label,desktop){
  const check=await p.evaluate(()=>{
    const shell=document.querySelector('.shell'),main=document.querySelector('main');
    const clips=[...document.querySelectorAll('.scenario-panel,.loc-panel,.portfolio-summary,.portfolio-record,.broadcast-panel,.bulletin,.paper,.article-copy,main')].filter(e=>e.clientHeight>0&&e.scrollHeight>e.clientHeight+3).map(e=>[e.className||e.tagName,e.clientHeight,e.scrollHeight]);
    const clippedButtons=[...document.querySelectorAll('main button,main a')].filter(e=>e.offsetWidth&&e.offsetHeight).filter(e=>{const r=e.getBoundingClientRect();return [...[main,...[e.closest('.scenario-panel'),e.closest('.loc-panel'),e.closest('.portfolio-summary'),e.closest('.portfolio-record')].filter(Boolean)]].some(parent=>{const pr=parent.getBoundingClientRect();return r.bottom>pr.bottom+2||r.right>pr.right+2||r.left<pr.left-2})}).map(e=>e.innerText);
    return {shellW:shell.clientWidth,shellH:shell.clientHeight,overflowX:document.documentElement.scrollWidth>innerWidth+1,overflowY:document.documentElement.scrollHeight>innerHeight+1,clips,clippedButtons}
  });
  assert(!check.overflowX,label+' horizontal overflow '+JSON.stringify(check));
  if(desktop){assert(!check.overflowY,label+' verticale scroll '+JSON.stringify(check));assert.equal(check.shellW,1000-(p.viewportSize().width===1000?0:2));assert.equal(check.shellH,500-(p.viewportSize().width===1000?0:2));assert.deepEqual(check.clips,[],label+' clip '+JSON.stringify(check));assert.deepEqual(check.clippedButtons,[],label+' clipped controls '+JSON.stringify(check))}
  console.log('PASS layout '+label,JSON.stringify(check));
}
async function shot(p,n){if(process.env.SCREENSHOTS){await fs.mkdir(process.env.SCREENSHOTS,{recursive:true});await p.screenshot({path:process.env.SCREENSHOTS+'/'+n+'.png',fullPage:true})}}
try{
 const [ctx,p]=await newPage({width:1000,height:500});
 await nav(p,'index.html');await layout(p,'desktop intro',true);await shot(p,'intro');
 await p.getByRole('link',{name:'Start als inwoner'}).click();await p.locator('.tv-screen').waitFor();await layout(p,'desktop Journaal',true);await shot(p,'journaal');
 await p.locator('.studio-frame img').evaluate(img=>img.decode());
 await p.locator('#transcript').click();await p.locator('dialog[open]').waitFor();await p.keyboard.press('Escape');
 await p.locator('[data-index="1"]').click();await p.getByRole('link',{name:'Lees artikel'}).click();await p.locator('.newspaper-article').waitFor();await layout(p,'desktop krant artikel',true);await shot(p,'krant-artikel');
 await p.locator('a[href="krant.html"]').filter({hasText:'Voorpagina'}).click();await p.locator('.newspaper-cover').waitFor();await layout(p,'desktop krant voorpagina',true);await shot(p,'krant');
 for(const id of ['buurthuis-01','plein-01','bericht-01']){await nav(p,'krant.html?id='+id);await layout(p,'desktop krant '+id,true);}
 await p.getByRole('link',{name:'Gezondheidscentrum',exact:true}).click();await p.locator('.citymap').waitFor();assert.match(await p.locator('.loc-panel').innerText(),/Perspectief:/);
 await nav(p,'stad.html');await p.locator('.citymap').waitFor();await p.locator('.city-image').evaluate(img=>img.decode());assert.equal(await p.locator('.map-button').count(),6);await layout(p,'desktop kaart',true);await shot(p,'kaart');
 for(const l of locaties){await p.locator('[data-loc="'+l.id+'"]').click();await p.getByRole('heading',{name:l.naam,exact:true}).waitFor();await layout(p,'desktop '+l.naam,true)}
 assert.match(await p.locator('.page-heading').innerText(),/6 \/ 6 bezocht/);
 await p.locator('#map-mode').click();assert.equal(await p.locator('.city-image').count(),0);await layout(p,'desktop tekstmenu',true);await p.locator('#map-mode').click();
 await p.locator('[data-loc="wonen"]').focus();await p.keyboard.press('Enter');await p.locator('#visit').click();await p.locator('dialog[open]').waitFor();await p.keyboard.press('Escape');
 await p.locator('#start-scenario').click();await p.locator('#stage-title').waitFor();await layout(p,'desktop situatie',true);
 await p.locator('#next').click();assert(await p.locator('#next').isDisabled());await layout(p,'desktop bronnen',true);await shot(p,'bronnen');
 for(const b of scenarios[0].bronnen){await p.locator('[data-source="'+b.id+'"]').click();await p.locator('dialog[open]').waitFor();await p.locator('#source-close').click()}
 await p.locator('#next').click();await layout(p,'desktop keuze',true);await shot(p,'keuze');
 await p.locator('input[value=eigen]').check();await layout(p,'desktop eigen keuze',true);await shot(p,'eigen-keuze');
 await p.locator('#own').fill('Mijn voorstel: controleer samen de ingang.');
 await p.locator('#argument').fill('Volgens het verslag zijn er drie treden. Ik weeg toegang en budget af.');
 await p.reload();assert.equal(await p.locator('#argument').inputValue(),'Volgens het verslag zijn er drie treden. Ik weeg toegang en budget af.');
 await p.locator('#next').click();await layout(p,'desktop eigen gevolgen',true);
 await p.locator('#next').click();await layout(p,'desktop reflectie',true);await shot(p,'reflectie');
 await p.locator('#reflection1').fill('HendicAAp wil zelfstandig naar binnen.');
 await p.locator('#reflection2').fill('Ik zou andere bezoekers vragen en kosten controleren.');
 await p.locator('button[form=reflection-form]').click();await layout(p,'desktop afgerond',true);
 await p.getByRole('link',{name:'Naar mijn portfolio'}).click();await p.locator('#export').waitFor();await layout(p,'desktop portfolio',true);await shot(p,'portfolio');
 const dl1=p.waitForEvent('download');await p.locator('#export').click();const d1=await dl1;const report=await fs.readFile(await d1.path(),'utf8');assert(report.includes('Mijn voorstel: controleer'));assert(report.includes('Verslag van de buurtvereniging'));
 const dl2=p.waitForEvent('download');await p.locator('#backup').click();const d2=await dl2;const backup=JSON.parse(await fs.readFile(await d2.path(),'utf8'));assert.equal(backup.scenarios['buurthuis-01'].status,'completed');
 await p.locator('#erase').click();await p.locator('#cancel').click();assert(await p.locator('#export').isVisible());
 await p.locator('#erase').click();await p.locator('#confirm').click();assert.equal(await p.locator('.stat strong').first().innerText(),'0 / 6');
 await p.locator('#import-file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});await p.locator('#confirm').click();assert(await p.locator('#export').isVisible());
 await p.reload();assert(await p.locator('#export').isVisible());
 await p.locator('#import-file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"schemaVersion":2}')});await p.getByRole('heading',{name:'Importeren niet gelukt'}).waitFor();await p.keyboard.press('Escape');
 console.log('PASS export verslag, JSON-backup, herladen, wissen annuleren/bevestigen, import geldig/ongeldig');
 for(const id of ['vast','tijdelijk','overleg']){
  await p.locator('#revise').click();await p.locator('#confirm').click();await p.locator('#next').click();await p.locator('[data-source="bron-1"]').click();await p.locator('#source-close').click();await p.locator('#next').click();await p.locator('input[value="'+id+'"]').check();await p.locator('#argument').fill('Ik gebruik bron 1; ik weeg het budget en zelfstandigheid af.');await p.locator('#next').click();await layout(p,'desktop gevolg '+id,true);assert.equal(await p.locator('.consequences li').count(),3);
  await p.locator('#next').click();await p.locator('#reflection1').fill('Ik dacht aan bezoekers en vrijwilligers.');await p.locator('#reflection2').fill('Ik wil kosten en veiligheid verder onderzoeken.');await p.locator('button[form=reflection-form]').click();await p.getByRole('link',{name:'Naar mijn portfolio'}).click();await p.locator('#export').waitFor();assert.match(await p.locator('.portfolio-record').innerText(),/Herzien/);
 }
 console.log('PASS alle vier vertakkingen en herziening'); 
 for(const id of ['plein-01','bericht-01']){
   await nav(p,'scenario.html?id='+id);await p.locator('#next').click();await p.locator('[data-source="bron-1"]').click();await p.locator('#source-close').click();await p.locator('#next').click();
   await p.locator('input[name=choice]').first().check();await p.locator('#argument').fill('Ik gebruik bron 1 en weeg verschillende belangen af.');
   await p.locator('#next').click();await layout(p,'desktop gevolgen '+id,true);await p.locator('#next').click();await p.locator('#reflection1').fill('Ik heb het belang van de andere inwoner meegewogen.');await p.locator('#reflection2').fill('Ik zou een aanvullende bron zoeken.');await p.locator('button[form=reflection-form]').click();
   await p.getByRole('link',{name:'Vervolg in de krant'}).click();await p.locator('#paper-followup').click();await p.locator('dialog[open]').waitFor();await p.keyboard.press('Escape');
 }
 await nav(p,'portfolio.html');await p.locator('#report-select').selectOption('buurthuis-01');assert.match(await p.locator('.record-text').innerText(),/Iedereen moet naar binnen kunnen/);
 await p.locator('#report-select').selectOption('plein-01');assert.match(await p.locator('.record-text').innerText(),/Meer groen of meer parkeerplaatsen/);
 await p.locator('#report-select').selectOption('bericht-01');assert.match(await p.locator('.record-text').innerText(),/Deel je het bericht/);
 console.log('PASS drie afzonderlijke portfolio’s en vervolgberichten');

 const pdf=await p.pdf({format:'A4',printBackground:true});
 assert(pdf.length>10000);console.log('PASS printlayout/PDF via Chromium');
 await ctx.close();
 for(const width of [390,320]){
  const [ctx,m]=await newPage({width,height:width===390?844:640});
  await nav(m,'index.html');await layout(m,'mobiel '+width+' intro',false);await shot(m,'mobiel-'+width+'-intro');
  await m.getByRole('link',{name:'Start als inwoner'}).click();await m.locator('.tv-screen').waitFor();await layout(m,'mobiel '+width+' Journaal',false);await shot(m,'mobiel-'+width+'-journaal');
  await nav(m,'krant.html');await layout(m,'mobiel '+width+' krant',false);await shot(m,'mobiel-'+width+'-krant');
  await nav(m,'krant.html?id=buurthuis-01');await layout(m,'mobiel '+width+' artikel',false);await shot(m,'mobiel-'+width+'-artikel');
  await nav(m,'stad.html');await m.locator('.citymap').waitFor();await layout(m,'mobiel '+width+' kaart',false);await shot(m,'mobiel-'+width+'-kaart');
  await m.locator('[data-loc="wonen"]').click();await m.locator('#start-scenario').click();await m.locator('#next').click();await m.locator('[data-source="bron-1"]').click();await m.locator('#source-close').click();await m.locator('#next').click();await m.locator('input[value=vast]').check();await m.locator('#argument').fill('Ik gebruik het verslag en denk aan toegankelijkheid en kosten.');await layout(m,'mobiel '+width+' keuze',false);await shot(m,'mobiel-'+width+'-keuze');
  await m.locator('#next').click();await m.locator('#next').click();await m.locator('#reflection1').fill('De vrijwilligers hebben een beperkt budget.');await m.locator('#reflection2').fill('Ik wil de offerte controleren.');await layout(m,'mobiel '+width+' reflectie',false);
  await m.locator('button[form=reflection-form]').click();await m.getByRole('link',{name:'Naar mijn portfolio'}).click();await m.locator('#export').waitFor();await layout(m,'mobiel '+width+' portfolio',false);await ctx.close();
 }
 assert.deepEqual(errors,[],'Geen browserfouten: '+errors.join(';'));
 console.log('PASS geen console-, JavaScript- of HTTP-fouten in geteste routes');
}finally{await browser.close()}
