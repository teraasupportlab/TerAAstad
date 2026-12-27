import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {blank,sanitize} from '../js/storage.js';
import {freshProgress,complete,startSecond,finishComparison} from '../js/scenario.js';
import {renderJournaal,renderKrant,followupText,speechText,editionView,openInterview,spriteMetrics,visibleReportageGuests} from '../js/news.js';
import {publishedNews,applyReleaseCode,formatReleaseCode,noteDownload} from '../js/release.js';
const read=n=>fs.readFile(new URL('../data/'+n+'.json',import.meta.url),'utf8').then(JSON.parse);
const [news,locaties,scenarios,robots]=await Promise.all(['nieuws','locaties','scenarios','robots'].map(read));
const state=blank();
let selectorMap=new Map(),buttons=[],modalData=null,saved=0,current=null,messages=[],voices=[{lang:'nl-NL',localService:true,default:true,name:'Teststem'}];
class MockElement {
  constructor(id=''){this.id=id;this.textContent='';this._html='';this.dataset={};this.events={};this.disabled=false;const classes=new Set();this.classList={add:(k)=>classes.add(k),remove:(k)=>classes.delete(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k),contains:k=>classes.has(k)}}
  set innerHTML(v){this._html=v;
    if(this.id==='main'){selectorMap=new Map();selectorMap.set('.tv-screen',new MockElement('tv-screen'))}
    for(const m of v.matchAll(/\bid="([^"]+)"/g))selectorMap.set('#'+m[1],new MockElement(m[1]));
    if(this.id==='bulletin-list'){buttons=[...v.matchAll(/data-index="(\d+)"/g)].map(m=>{const b=new MockElement();b.dataset.index=m[1];selectorMap.set('[data-index="'+m[1]+'"]',b);return b})}
    if(this.id==='bulletin-actions'&&!v.includes('id="news-followup"'))selectorMap.delete('#news-followup');
  }
  get innerHTML(){return this._html}
  focus(){}
  close(){this.events.close?.()}
  addEventListener(name,fn){this.events[name]=fn}
  click(){this.onclick?.();this.events.click?.()}
}
const main=new MockElement('main');
globalThis.location={search:'?editie=1',assign(url){this.search=url.includes('?')?url.slice(url.indexOf('?')):''}};
globalThis.document={querySelector:s=>selectorMap.get(s)||null,querySelectorAll:s=>s==='.bulletin-item'?buttons:[]};
globalThis.window={addEventListener(){},print(){},speechSynthesis:{getVoices:()=>voices,speak:u=>{current=u;u.onstart?.()},cancel(){current=null}}};
globalThis.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};window.SpeechSynthesisUtterance=SpeechSynthesisUtterance;
const ctx={main,news,robots,locaties,scenarios,state,persist(){saved++},show(s){messages.push(s)},esc:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),modal:(title,body,init)=>{modalData={title,body};const d=new MockElement('dialog');selectorMap.set('#dialog',d);d.innerHTML=body;init?.()}};
const el=s=>document.querySelector(s);
const first=editionView(news,null,1),latest=editionView(news,null,2);assert.equal(editionView(news,null,null).editie.nummer,32);assert.equal(latest.editie.nummer,2);assert.equal(first.items.length,3);assert.equal(latest.items.length,3);assert.equal(editionView(news,'buurthuis-01',2).editie.nummer,1);
renderJournaal(ctx);
assert.match(main.innerHTML,/TerAA JournAAl/);assert.match(main.innerHTML,/studio.webp/);assert.equal(buttons.length,3);
assert(el('#tv-headline').textContent===news.items[0].titel);
el('#play-all').click();
const utterances=[];
while(current){const u=current;utterances.push(u.text);assert.equal(u.lang,'nl-NL');assert.equal(u.voice.name,'Teststem');current=null;u.onend?.()}
assert.deepEqual(utterances,[news.opening,...first.items.map(n=>n.journaal),news.closing].map(speechText));
assert.equal(utterances[0],'Welkom bij het Terraa journaal. Mijn naam is Journalista. Dit is het nieuws uit Terraastad.');
assert.match(utterances.at(-1),/Terraakrant/);
assert.equal(speechText('TerAA JournAAl, JournalistAA, TerAAstad, De TerAAkrant, kAArel, AAdje, HendicAAp, straat, A A.'),'Terraa journaal, Journalista, Terraastad, De Terraakrant, karel, Adje, Hendicap, straat, A.');
assert.equal(speechText('terAA, terrAA, Ter A A stad, Ter AA krant'),'Terraa, Terraa, Terraastad, Terraakrant');
assert.equal(speechText('ReporterAA'), 'Reportera');
assert.equal(speechText('Normaal Nederlands: haar, gaan, meedoen en journaal.'),'Normaal Nederlands: haar, gaan, meedoen en journaal.');
assert.equal(Object.keys(state.news.listened).length,3);assert(el('#stop').disabled);assert(!el('.tv-screen').classList.contains('speaking'));
buttons[1].click();assert.equal(el('#tv-headline').textContent,news.items[1].titel);
el('#play-item').click();const stale=current;assert(stale.text===speechText(news.items[1].journaal));el('#stop').click();const saveCount=saved;stale.onend?.();assert.equal(saved,saveCount,'stale playback cannot mark new progress');
el('#transcript').click();assert.match(modalData.body,/gemeenteplein/);
voices=[{lang:'en-US',name:'English'}];el('#play-item').click();assert.match(el('#broadcast-status').textContent,/geen Nederlandse browserstem/);assert(el('#stop').disabled);
voices=[{lang:'nl-NL',localService:true,default:true,name:'Teststem'}];
el('#edition-select').onchange({target:{value:'2'}});assert.equal(location.search,'?editie=2');
renderJournaal(ctx);assert.equal(buttons.length,3);assert.equal(el('#tv-headline').textContent,latest.items[0].titel);
el('#play-all').click();const spoken2=[];
while(current){const u=current;spoken2.push(u.text);current=null;u.onend?.();}
assert.deepEqual(spoken2,[news.opening,...latest.items.map(n=>n.journaal),news.closing].map(speechText));
assert.equal(Object.keys(state.news.listened).length,6);
console.log('PASS news: AA-uitspraak genormaliseerd, volledige afspeellijst, losse nieuwsitems, stoppen, oude callbacks genegeerd, transcript en geen NL stem (gesimuleerde browser-API).');
for(const item of news.items){
 location.search='?id='+item.id;renderKrant(ctx);assert(main.innerHTML.includes(item.titel));assert(main.innerHTML.includes('locatie='+item.locaties[0]+'&nieuws='+item.id));assert(main.innerHTML.includes('locatie='+item.locaties[1]+'&nieuws='+item.id));assert(state.news.opened[item.id]);
 const s=scenarios.find(x=>x.id===item.id),p=freshProgress(s);
 assert.equal(followupText(s,p),null);const answer={choice:s.nodes.find(n=>n.type==='choice').keuzes[0].id,sources:[s.bronnen[0].id],argument:'Argument',reflection1:'Reflectie 1',reflection2:'Reflectie 2'};Object.assign(p,answer);complete(p,s);assert.equal(followupText(s,p),null);startSecond(p,s,{confirmed:true});Object.assign(p,answer);complete(p,s);p.explanations.final='Mijn eindreflectie';finishComparison(p,s);state.scenarios[s.id]=p;
 assert(followupText(s,p).effects.length>=2);renderKrant(ctx);el('#paper-followup').click();assert.match(modalData.body,/simulatie/);assert.match(modalData.body,/portfolio.html/);
}
for(const edition of news.edities){location.search='?editie='+edition.nummer;renderKrant(ctx);assert.match(main.innerHTML,/newspaper-cover/);for(const n of news.items.filter(n=>n.editie===edition.nummer))assert(main.innerHTML.includes('krant.html?id='+n.id));}
location.search='';renderKrant(ctx);assert.match(main.innerHTML,/EDITIE 32/);
const restored=sanitize(state,locaties,scenarios);assert.equal(Object.keys(restored.news.opened).length,32);assert.equal(Object.keys(restored.news.listened).length,6);
console.log('PASS: alle 32 krantenartikelen en edities, gekoppelde hoofd- en nevenlocaties, voorpagina, fictieve vervolgberichten en nieuwsvoortgang.');

// The actual student view uses filtered single-item editions.
const student=blank();
const studentCtx={...ctx,state:student,news:publishedNews(news,student)};
location.search='?id=camera-01';renderJournaal(studentCtx);
assert.equal(buttons.length,1);assert.equal(el('#tv-headline').textContent,news.items[0].titel);
assert(!main.innerHTML.includes('camera-01'));assert(!el('#bulletin-list').innerHTML.includes(news.items[5].titel));
el('#play-all').click();const one=[];while(current){const u=current;one.push(u.text);current=null;u.onend?.();}
assert.deepEqual(one,[news.opening,news.items[0].journaal,news.closing].map(speechText));
location.search='?id=camera-01';renderKrant(studentCtx);
assert(main.innerHTML.includes(news.items[0].titel));assert(!main.innerHTML.includes(news.items[5].titel));assert(!student.news.opened['camera-01']);
applyReleaseCode(student,formatReleaseCode(2));studentCtx.news=publishedNews(news,student);
assert.equal(studentCtx.news.items.length,1);
student.scenarios['buurthuis-01']=state.scenarios['buurthuis-01'];assert(noteDownload(student,'buurthuis-01'));
studentCtx.news=publishedNews(news,student);
location.search='';renderJournaal(studentCtx);
assert.equal(buttons.length,1);assert.equal(el('#tv-headline').textContent,news.items[1].titel);
location.search='?editie=1';renderJournaal(studentCtx);assert.equal(el('#tv-headline').textContent,news.items[0].titel);
location.search='';renderKrant(studentCtx);assert(main.innerHTML.includes(news.items[1].titel));assert(main.innerHTML.includes(news.items[0].titel));assert(!main.innerHTML.includes(news.items[2].titel));
location.search='?id=plein-01';renderKrant(studentCtx);assert(student.news.opened['plein-01']);
console.log('PASS studentnieuws: één dossier per editie, actieve editie als standaard, alleen vrijgegeven archief en blokkering van directe toekomstige nieuwslinks.');

// Visible alpha bounds: 20×30 padded image, visible content 10×18.
const bitmap=new Uint8ClampedArray(20*30*4);
for(let y=4;y<22;y++)for(let x=2;x<12;x++)bitmap[(y*20+x)*4+3]=255;
const metrics=spriteMetrics(bitmap,20,30);
assert.equal(metrics.scale,30/18);assert(Math.abs(metrics.bottom+8/30*(30/18)*100)<1e-8);
assert.equal(metrics.shift,15);assert.equal(spriteMetrics(new Uint8ClampedArray(16),2,2),null);
assert.deepEqual(visibleReportageGuests(['a','b','c'],['a','b'],'b'),['a','b']);
assert.deepEqual(visibleReportageGuests(['a','b','c'],['a','b'],'c'),['a','c']);
assert.deepEqual(visibleReportageGuests(['a','b','c'],['a','c'],'a'),['a','c']);
// The reporter and every participant are actually rendered. Speak each line in
// order; a stop invalidates callbacks and no hidden item can open its report.
for(const n of news.items){
 assert(openInterview(ctx,n));
 assert(modalData.body.includes(n.interview.locatie));assert(modalData.body.includes(n.interview.beeld.asset));assert(modalData.body.includes(n.interview.beeld.omschrijving));assert(modalData.body.includes('ReporterAA.png'));assert(!modalData.body.includes('JournalistAA.png'));assert.equal(el('#scene-robot-0').id,'scene-robot-0');
 assert.match(modalData.body,/data-facing="right" data-slot="reporter"/);assert.match(modalData.body,/data-facing="left" data-slot="guest-one"/);assert.match(modalData.body,/src="robots\/ReporterAA\.png" data-fallback="assets\/robots\/ReporterAA\.png"/);
 const reporterImage=el('#scene-sprite-0');reporterImage.dataset.fallback='assets/robots/ReporterAA.png';reporterImage.events.error();assert.equal(reporterImage.src,'assets/robots/ReporterAA.png');assert.equal(reporterImage.dataset.fallbackUsed,'1');
 el('#interview-evidence').click();assert(el('#location-stage').classList.contains('evidence-view'));el('#interview-evidence').click();assert(!el('#location-stage').classList.contains('evidence-view'));
 for(const t of n.interview.gesprek)assert(modalData.body.includes(robots.find(r=>r.id===t.spreker).naam));
 el('#interview-play').click();const spoken=[];
 while(current){const u=current;spoken.push(u.text);assert.equal(u.lang,'nl-NL');
  const currentSpeaker=n.interview.gesprek[spoken.length-1].spreker;
  const roster=[...new Set(n.interview.gesprek.map(t=>t.spreker))],actor=el('#scene-robot-'+roster.indexOf(currentSpeaker));
  assert(actor.classList.contains('speaking'));assert.notEqual(actor.dataset.slot,'offscreen');
  if(roster.length===3){assert.equal(el('#scene-robot-1').dataset.slot,'guest-one');assert.equal(el('#scene-robot-2').dataset.slot,'guest-two')}
  current=null;u.onend?.()
 }
 assert.deepEqual(spoken,n.interview.gesprek.map(t=>speechText(t.tekst)));
 assert.match(el('#interview-status').textContent,/afgelopen/);
 el('#interview-play').click();const old=current;el('#interview-stop').click();old.onend?.();assert.equal(current,null);
 el('#dialog').close();
}
assert.equal(openInterview({...ctx,news:publishedNews(news,blank())},news.items.at(-1)),false);
voices=[{lang:'en-US',name:'English'}];assert(openInterview(ctx,news.items[0]));el('#interview-play').click();assert.match(el('#interview-status').textContent,/geen Nederlandse browserstem/);assert(el('#interview-stop').disabled);
console.log('PASS: alle 32 interviews, robotnamen, volledige Nederlandse spreekvolgorde, stop, geen NL stem, geblokkeerde reportage.');
