import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {blank,sanitize} from '../js/storage.js';
import {freshProgress,complete,startSecond,finishComparison} from '../js/scenario.js';
import {renderJournaal,renderKrant,followupText,speechText} from '../js/news.js';
const read=n=>fs.readFile(new URL('../data/'+n+'.json',import.meta.url),'utf8').then(JSON.parse);
const [news,locaties,scenarios]=await Promise.all(['nieuws','locaties','scenarios'].map(read));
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
  addEventListener(name,fn){this.events[name]=fn}
  click(){this.onclick?.();this.events.click?.()}
}
const main=new MockElement('main');
globalThis.location={search:''};
globalThis.document={querySelector:s=>selectorMap.get(s)||null,querySelectorAll:s=>s==='.bulletin-item'?buttons:[]};
globalThis.window={addEventListener(){},print(){},speechSynthesis:{getVoices:()=>voices,speak:u=>{current=u;u.onstart?.()},cancel(){current=null}}};
globalThis.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};window.SpeechSynthesisUtterance=SpeechSynthesisUtterance;
const ctx={main,news,locaties,scenarios,state,persist(){saved++},show(s){messages.push(s)},esc:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),modal:(title,body)=>{modalData={title,body}}};
const el=s=>document.querySelector(s);
renderJournaal(ctx);
assert.match(main.innerHTML,/TerAA JournAAl/);assert.match(main.innerHTML,/studio.webp/);assert.equal(buttons.length,3);
assert(el('#tv-headline').textContent===news.items[0].titel);
el('#play-all').click();
const utterances=[];
while(current){const u=current;utterances.push(u.text);assert.equal(u.lang,'nl-NL');assert.equal(u.voice.name,'Teststem');current=null;u.onend?.()}
assert.deepEqual(utterances,[news.opening,...news.items.map(n=>n.journaal),news.closing].map(speechText));
assert.equal(utterances[0],'Welkom bij het Terraa journaal. Mijn naam is Journalista. Dit is het nieuws uit Terraastad.');
assert.match(utterances.at(-1),/Terraakrant/);
assert.equal(speechText('TerAA JournAAl, JournalistAA, TerAAstad, De TerAAkrant, kAArel, AAdje, HendicAAp, straat, A A.'),'Terraa journaal, Journalista, Terraastad, De Terraakrant, karel, Adje, Hendicap, straat, A.');
assert.equal(speechText('terAA, terrAA, Ter A A stad, Ter AA krant'),'Terraa, Terraa, Terraastad, Terraakrant');
assert.equal(speechText('Normaal Nederlands: haar, gaan, meedoen en journaal.'),'Normaal Nederlands: haar, gaan, meedoen en journaal.');
assert.equal(Object.keys(state.news.listened).length,3);assert(el('#stop').disabled);assert(!el('.tv-screen').classList.contains('speaking'));
buttons[1].click();assert.equal(el('#tv-headline').textContent,news.items[1].titel);
el('#play-item').click();const stale=current;assert(stale.text===speechText(news.items[1].journaal));el('#stop').click();const saveCount=saved;stale.onend?.();assert.equal(saved,saveCount,'stale playback cannot mark new progress');
el('#transcript').click();assert.match(modalData.body,/gemeenteplein/);
voices=[{lang:'en-US',name:'English'}];el('#play-item').click();assert.match(el('#broadcast-status').textContent,/geen Nederlandse browserstem/);assert(el('#stop').disabled);
voices=[{lang:'nl-NL',localService:true,default:true,name:'Teststem'}];
console.log('PASS news: AA-uitspraak genormaliseerd, volledige afspeellijst, losse nieuwsitems, stoppen, oude callbacks genegeerd, transcript en geen NL stem (gesimuleerde browser-API).');
for(const item of news.items){
 location.search='?id='+item.id;renderKrant(ctx);assert(main.innerHTML.includes(item.titel));assert(main.innerHTML.includes('locatie='+item.locaties[0]+'&nieuws='+item.id));assert(main.innerHTML.includes('locatie='+item.locaties[1]+'&nieuws='+item.id));assert(state.news.opened[item.id]);
 const s=scenarios.find(x=>x.id===item.id),p=freshProgress(s);
 assert.equal(followupText(s,p),null);const answer={choice:s.nodes.find(n=>n.type==='choice').keuzes[0].id,sources:[s.bronnen[0].id],argument:'Argument',reflection1:'Reflectie 1',reflection2:'Reflectie 2'};Object.assign(p,answer);complete(p,s);assert.equal(followupText(s,p),null);startSecond(p,s,{confirmed:true});Object.assign(p,answer);complete(p,s);p.explanations.final='Mijn eindreflectie';finishComparison(p,s);state.scenarios[s.id]=p;
 assert(followupText(s,p).effects.length>=2);renderKrant(ctx);el('#paper-followup').click();assert.match(modalData.body,/simulatie/);assert.match(modalData.body,/portfolio.html/);
}
location.search='';renderKrant(ctx);assert.match(main.innerHTML,/newspaper-cover/);for(const n of news.items)assert(main.innerHTML.includes('krant.html?id='+n.id));
const restored=sanitize(state,locaties,scenarios);assert.equal(Object.keys(restored.news.opened).length,3);assert.equal(Object.keys(restored.news.listened).length,3);
console.log('PASS: alle drie krantenartikelen, gekoppelde hoofd- en nevenlocaties, voorpagina, fictieve vervolgberichten en nieuwsvoortgang.');
