// Lightweight DOM harness for the real app boot and its release handlers.
// This checks UI routing/state, not CSS layout or native browser download prompts.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {blank,read,save,TEACHER_DRAFT_KEY,TEST_RESET_KEY} from '../js/storage.js';
import {freshProgress,complete,startSecond,finishComparison} from '../js/scenario.js';
import {formatReleaseCode,applyReleaseCode,releaseStatus} from '../js/release.js';
const data=Object.fromEntries(await Promise.all(['robots','locaties','scenarios','nieuws'].map(async n=>[n,JSON.parse(await fs.readFile(new URL('../data/'+n+'.json',import.meta.url))) ])));
globalThis.fetch=async url=>({ok:true,json:async()=>structuredClone(data[url.match(/data\/([^.]+)\.json/)[1]])});
const users={student:new Map(),teacher:new Map()};
let elements,selectors,body,downloads,serial=0;
class El{
 constructor(id=''){this.id=id;this._html='';this.textContent='';this.value='';this.children=[];this.handlers={};this.style={};this.dataset={};this.disabled=false;this.open=false;this.attrs={};this.classes=new Set();this.classList={toggle:(c,on)=>on?this.classes.add(c):this.classes.delete(c),add:c=>this.classes.add(c),remove:c=>this.classes.delete(c)}}
 set innerHTML(v){
  for(const key of this.keys||[])elements.delete(key);
  this.keys=[];this._html=v;
  for(const match of v.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)){
   const id=match[1],e=new El(id);e.value=match[0].match(/\bvalue="([^"]*)"/)?.[1]||'';elements.set('#'+id,e);this.keys.push('#'+id);
  }
  if(v.includes('news-badge')){elements.set('.news-badge',new El());this.keys.push('.news-badge')}
  if(v.includes('dialog-close')){elements.set('.dialog-close',new El());this.keys.push('.dialog-close')}
  if(v.includes('toast-close')){elements.set('.toast-close',new El());this.keys.push('.toast-close')}
  if(v.includes('tv-screen')){elements.set('.tv-screen',new El());this.keys.push('.tv-screen')}
  if(v.includes('data-vote=')){
   selectors['[data-vote]']=[];
   for(const m of v.matchAll(/<input[^>]*data-vote="([^"]+)"[^>]*>/g)){const e=new El();e.dataset.vote=m[1];e.value=m[0].match(/value="([^"]*)"/)?.[1]||'';selectors['[data-vote]'].push(e);for(const type of ['bar','pct'])elements.set('[data-'+type+'="'+m[1]+'"]',new El())}
  }
 }
 get innerHTML(){return this._html}
 querySelector(s){return elements.get(s)||null}
 querySelectorAll(s){return selectors[s]||[]}
 addEventListener(name,fn){this.handlers[name]=fn}
 setAttribute(k,v){this.attrs[k]=v}
 showModal(){this.open=true}close(){this.open=false}focus(){}select(){}
 remove(){if(this.className==='news-toast')elements.delete('.news-toast')}
 click(){if(this.download){downloads.push(this.download);return}return this.onclick?.()??this.handlers.click?.()}
 getContext(){return null}
 insertAdjacentHTML(){}
 append(el){if(el.className==='news-toast')elements.set('.news-toast',el)}
}
function storage(store){return{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}}
const get=s=>elements.get(s);
let timers=[];
const nativeTimer=globalThis.setTimeout;
globalThis.setTimeout=(fn,ms,...a)=>{if(ms===12000||ms===2000){timers.push(fn);return 1}return nativeTimer(fn,ms,...a)};
const mappings={index:'intro',stad:'stad',scenario:'scenario',docent:'docent',portfolio:'portfolio',journaal:'journaal',krant:'krant'};
async function boot(path,user='student'){
 const url=new URL(path,'https://teraasupportlab.github.io/TerAAstad/');
 elements=new Map();selectors={};downloads=[];body=new El('body');body.dataset={page:mappings[url.pathname.split('/').at(-1).split('.')[0]]};
 for(const id of ['main','dialog','live','top'])elements.set('#'+id,new El(id));
 globalThis.localStorage=storage(users[user]);globalThis.sessionStorage=storage(new Map());
 globalThis.location={href:url.href,pathname:url.pathname,search:url.search,hash:url.hash,assign:v=>{location.assigned=v}};
 globalThis.history={replaceState(_a,_b,value){const next=new URL(value,location.href);Object.assign(location,{search:next.search,href:next.href,pathname:next.pathname,hash:next.hash})}};
 globalThis.document={body,querySelector:s=>get(s)||null,querySelectorAll:s=>selectors[s]||[],createElement:()=>new El()};
 globalThis.window={addEventListener(){},print(){}};
 await import('../js/app.js?ui-test='+ ++serial);
 await new Promise(setImmediate);await new Promise(setImmediate);
 assert(!get('#main').innerHTML.includes('TerAAstad kon niet laden'),get('#main').innerHTML);
}
const current=()=>read(data.locaties,data.scenarios);
const submit=el=>el.onsubmit({preventDefault(){}});
await boot('index.html');
assert(get('.news-toast').innerHTML.includes(data.nieuws.items[0].titel));assert.equal(get('#news-alert').attrs['aria-label'],'Nieuwsmeldingen: 1 ongelezen');
assert(!get('#main').innerHTML.includes(data.nieuws.items[1].titel));
await boot('index.html');assert(!get('.news-toast'),'melding niet dubbel bij herladen');
get('#news-alert').click();assert(get('#dialog').open);
get('#release-code').value='onjuist';submit(get('#release-code-form'));assert.match(get('#release-code-message').textContent,/Ongeldige/);
get('#release-code').value=formatReleaseCode(2);submit(get('#release-code-form'));assert.equal(location.assigned,'index.html?code-ok=1');
assert.equal(current().release.through,2);assert.equal(releaseStatus(current()).activeId,'buurthuis-01');
await boot('scenario.html?id=plein-01');assert.match(get('#main').innerHTML,/nog niet beschikbaar/);assert(!get('#main').innerHTML.includes(data.scenarios[1].titel));assert(!current().scenarios['plein-01']);
await boot('portfolio.html?id=plein-01');assert(!get('#main').innerHTML.includes(data.scenarios[1].titel));
await boot('stad.html?locatie=bestuur&nieuws=plein-01');assert(!get('#main').innerHTML.includes(data.scenarios[1].titel));assert(!get('#main').innerHTML.includes('scenario.html?id=plein-01'));
await boot('docent.html','teacher');assert(get('#teacher-release'));get('#teacher-release').click();assert.equal(get('#teacher-release-code').value,formatReleaseCode(1));assert(get('#release-next'));
get('#release-next').click();const code=get('#teacher-release-code').value,link=get('#teacher-release-link').value;
assert.equal(code,formatReleaseCode(2));assert.equal(new URL(link).searchParams.get('vrijgave'),code);
await boot('docent.html','teacher');get('#teacher-release').click();assert.equal(get('#teacher-release-code').value,code);
get('#reset-release').click();assert(get('#dialog').open);get('#confirm-release').click();assert.equal(get('#teacher-release-code').value,formatReleaseCode(1));
// The student's local state remains independent, and a valid share link is accepted.
await boot('index.html?vrijgave='+encodeURIComponent(code));assert.equal(current().release.through,2);
assert.equal(releaseStatus(current()).activeId,'buurthuis-01');
const state=current(),s=data.scenarios[0],p=freshProgress(s),answer={sources:['bron-1'],choice:'vast',argument:'Met bronnen onderbouwd.',reflection1:'Ik heb nagedacht.',reflection2:'Ik wil meer weten.'};
Object.assign(p,answer);complete(p,s);startSecond(p,s,{confirmed:true});Object.assign(p,answer);complete(p,s);p.explanations.final='Ik heb gehoord wat anderen vinden.';assert(finishComparison(p,s));state.scenarios[s.id]=p;save(state);
await boot('portfolio.html?id=buurthuis-01');assert(get('#export'));assert(!get('#main').innerHTML.includes(data.scenarios[1].titel));
await get('#export').handlers.click();
assert.deepEqual(downloads,['BurgerschAAp-portfolio-buurthuis-01.pdf']);assert(current().release.exported['buurthuis-01']);assert.equal(releaseStatus(current()).activeId,'plein-01');
assert(get('.news-toast').innerHTML.includes(data.nieuws.items[1].titel));assert(get('#main').innerHTML.includes(data.scenarios[1].titel));assert(!get('#main').innerHTML.includes(data.scenarios[2].titel));
await boot('index.html');assert(!get('.news-toast'));assert.match(get('#main').innerHTML,/Groen of parkeren/);
console.log('PASS echte app-handlers via DOM-model: melding, codeformulier, docentknoppen, deelbare link, directe routeblokkade en PDF-download die de volgende melding activeert.');

// Teacher and student share a browser in actual testing; testreset erases both.
await boot('docent.html','student');
assert(current().scenarios['buurthuis-01']);sessionStorage.setItem(TEACHER_DRAFT_KEY,'{"test":1}');
get('#teacher-release').click();get('#release-next').click();assert.equal(get('#teacher-release-code').value,formatReleaseCode(2));
get('#reset-test').click();assert(get('#dialog').open);get('#cancel-test-reset').click();assert(current().scenarios['buurthuis-01']);
get('#reset-test').click();get('#confirm-test-reset').click();assert.equal(location.assigned,'index.html');
assert.deepEqual(current(),blank());assert.equal(sessionStorage.getItem(TEACHER_DRAFT_KEY),null);assert(localStorage.getItem(TEST_RESET_KEY));
await boot('index.html','student');assert(get('.news-toast').innerHTML.includes(data.nieuws.items[0].titel));
await boot('scenario.html?id=bericht-01','student');assert.match(get('#main').innerHTML,/nog niet beschikbaar/);
await boot('docent.html','student');get('#teacher-release').click();assert.equal(get('#teacher-release-code').value,formatReleaseCode(1));
console.log('PASS testreset met bevestiging: leerlingdata, referendums en docentvrijgave gewist; derde dilemma gesloten.');
