// Lightweight DOM harness for the real app boot and its release handlers.
// This checks UI routing/state, not CSS layout or native browser download prompts.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {blank,read,save,TEACHER_DRAFT_KEY,TEST_RESET_KEY} from '../js/storage.js';
import {freshProgress,complete,startSecond,finishComparison,choices} from '../js/scenario.js';
import {formatReleaseCode,applyReleaseCode,releaseStatus,releaseCount,sequence} from '../js/release.js';
const data=Object.fromEntries(await Promise.all(['robots','locaties','scenarios','nieuws'].map(async n=>[n,JSON.parse(await fs.readFile(new URL('../data/'+n+'.json',import.meta.url))) ])));
globalThis.fetch=async url=>({ok:true,json:async()=>structuredClone(data[url.match(/data\/([^.]+)\.json/)[1]])});
const users={student:new Map(),teacher:new Map()};
let elements,selectors,body,downloads,serial=0;
class El{
 constructor(id=''){this.id=id;this._html='';this.textContent='';this.value='';this.children=[];this.handlers={};this.style={};this.dataset={};this.disabled=false;this.open=false;this.attrs={};this.classes=new Set();this.classList={toggle:(c,on)=>on?this.classes.add(c):this.classes.delete(c),add:c=>this.classes.add(c),remove:c=>this.classes.delete(c)}}
 set innerHTML(v){
  const removeChildren=el=>{for(const key of el?.keys||[]){removeChildren(elements.get(key));elements.delete(key)}};removeChildren(this);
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
const mappings={index:'intro',stad:'stad',scenario:'scenario',docent:'docent',portfolio:'portfolio',dashboard:'dashboard',handleiding:'handleiding',journaal:'journaal',krant:'krant'};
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

// v0.6.2: all released codes remain visible and independently shareable.
await boot('docent.html','teacher');get('#teacher-release').click();
for(let n=2;n<=releaseCount;n++){
 get('#release-next').click();
 for(let k=1;k<=n;k++){assert(get('#release-select-'+k));assert(get('#main').innerHTML.includes('<code>'+formatReleaseCode(k)+'</code>'))}
 for(let k=n+1;k<=releaseCount;k++){assert(!get('#release-select-'+k));assert(!get('#main').innerHTML.includes(formatReleaseCode(k)))}
 assert.equal(get('#teacher-release-code').value,formatReleaseCode(n));
}
assert(!get('#release-next'));
await boot('docent.html','teacher');get('#teacher-release').click();
for(let n=1;n<=releaseCount;n++){
 get('#release-select-'+n).click();assert.equal(get('#teacher-release-code').value,formatReleaseCode(n));
 assert.equal(new URL(get('#teacher-release-link').value).searchParams.get('vrijgave'),formatReleaseCode(n));
 assert.equal(get('#main').innerHTML.match(/<code>AA-NIEUWS-/g).length,releaseCount);
}
get('#reset-release').click();get('#confirm-release').click();assert(get('#release-select-1'));assert(!get('#release-select-2'));
console.log('PASS docent: alle 32 vrijgavecodes blijven zichtbaar na herladen, oude code en bijbehorende link kunnen worden geselecteerd, niet-vrijgegeven codes ontbreken.');

// The same six-step route resumes the exact persisted lesson state.
users.route=new Map();
const id=s.id;
const expectPhase=(n)=>assert.match(get('#main').innerHTML,new RegExp('class="route-current" aria-current="step"><span class="route-number" aria-hidden="true">'+n+'<'));
const checkResume=async(n,href,label)=>{
 await boot('index.html','route');expectPhase(n);assert(get('#main').innerHTML.includes(label));assert(get('#top').innerHTML.includes('class="nav-dilemma" href="'+href+'"'));
};
await checkResume(1,'journaal.html?id='+id,'Bekijk het nieuws');
await boot('journaal.html?id='+id,'route');assert(get('#bulletin-actions').innerHTML.includes('Stap 2 · Start eerste invulling'));
await boot('krant.html?id='+id,'route');assert(get('#main').innerHTML.includes('Stap 2 · Start eerste invulling'));
await boot('scenario.html?id='+id,'route');expectPhase(2);
await checkResume(2,'scenario.html?id='+id,'Verder met eerste invulling');
let rstate=current();const rprogress=rstate.scenarios[id];
Object.assign(rprogress,answer);assert(complete(rprogress,s));save(rstate);
await checkResume(3,'scenario.html?id='+id,'Naar les, debat en referendum');
await boot('scenario.html?id='+id,'route');expectPhase(3);assert(get('#stage').innerHTML.includes('Stop hier tot je docent de les heeft gegeven.'));
get('#class-confirm').checked=true;submit(get('#class-form'));expectPhase(4);
await checkResume(4,'scenario.html?id='+id,'Verder met tweede invulling');
rstate=current();Object.assign(rstate.scenarios[id],answer);assert(complete(rstate.scenarios[id],s));save(rstate);
await checkResume(5,'scenario.html?id='+id,'Vergelijk je antwoorden');
await boot('scenario.html?id='+id,'route');expectPhase(5);
// unchanged answers advance through the comparison screens to final reflection
while(get('#compare-form'))submit(get('#compare-form'));
get('#final-reflection').value='Ik heb verschillende meningen gehoord.';get('#final-reflection').oninput({target:get('#final-reflection')});submit(get('#final-form'));expectPhase(6);
await checkResume(6,'portfolio.html?id='+id,'Download je portfolio (PDF)');
await boot('portfolio.html?id='+id,'route');expectPhase(6);assert(get('#export'));
await get('#export').handlers.click();assert(!get('#main').innerHTML.includes('aria-current="step"'));assert(get('#main').innerHTML.includes('Volgende vrijgavecode'));
await boot('index.html','route');assert(get('#intro-code'));assert(!get('#main').innerHTML.includes('aria-current="step"'));
console.log('PASS leerling: alle zes stappen en hervatlinks, klassikale wachtinstructie, vergelijking, PDF en wachten op volgende vrijgave.');

// A location hosting several scenarios must focus the released active one, not a future story.
users.map=new Map();
await boot('index.html','map');
let mapState=current();applyReleaseCode(mapState,formatReleaseCode(7));
for(const dossier of data.scenarios.slice(0,6)){
 const p=freshProgress(dossier);const option=dossier.nodes.find(n=>n.type==='choice').keuzes[0].id;
 const input={...answer,sources:[dossier.bronnen[0].id],choice:option};
 Object.assign(p,input);assert(complete(p,dossier));startSecond(p,dossier,{confirmed:true});Object.assign(p,input);assert(complete(p,dossier));p.explanations.final='Ik heb argumenten afgewogen.';assert(finishComparison(p,dossier));mapState.scenarios[dossier.id]=p;mapState.release.exported[dossier.id]=new Date().toISOString();
}
save(mapState);
await boot('stad.html?locatie=werk','map');assert(get('#main').innerHTML.includes('scenario.html?id=laptop-01'));assert(!get('#main').innerHTML.includes('scenario.html?id=veiligwerk-01'));
await boot('stad.html?locatie=werk&nieuws=rooster-01','map');assert(get('#main').innerHTML.includes(data.scenarios[3].titel));
await boot('stad.html?locatie=werk&nieuws=veiligwerk-01','map');assert(!get('#main').innerHTML.includes('scenario.html?id=veiligwerk-01'));
console.log('PASS stadskaart: actief dossier op een gedeelde locatie, eerder dossier en blokkering van toekomstig dossier.');


// v0.8.0: dashboard, chronicle, guide, and automatic final celebration.
users.dashboard=new Map();await boot('dashboard.html','dashboard');assert.match(get('#main').innerHTML,/Mijn stad/);assert.match(get('#main').innerHTML,/Tussenportfolio/);assert.match(get('#main').innerHTML,/id="bundle-pdf" disabled/);assert.match(get('#chronicle-feed').innerHTML,/Het verhaal/);assert(!get('#celebrate'));assert(!get('#main').innerHTML.includes(data.scenarios[1].titel));
let ds=current();const makeRecord=(dossier)=>{const pp=freshProgress(dossier);const input={...answer,sources:[dossier.bronnen[0].id],choice:choices(dossier)[0].id};Object.assign(pp,input);assert(complete(pp,dossier));startSecond(pp,dossier,{confirmed:true});Object.assign(pp,input);assert(complete(pp,dossier));pp.explanations.final='Ik heb argumenten vergeleken.';assert(finishComparison(pp,dossier));return pp};
ds.scenarios[s.id]=makeRecord(s);ds.release.exported[s.id]=new Date().toISOString();save(ds);
await boot('dashboard.html','dashboard');assert(get('#city-report-1'));assert(!get('#city-report-2'));get('#city-report-1').click();assert(get('#dialog').open);assert.match(get('#dialog').innerHTML,/JournalistAA/);assert.match(get('#dialog').innerHTML,/geen klasuitslag/);get('#dialog').close();get('#chronicle-location').onchange({target:{value:'werk'}});assert(!get('#city-report-1'));get('#chronicle-location').onchange({target:{value:'all'}});assert(get('#city-report-1'));await get('#bundle-pdf').onclick();assert.deepEqual(downloads,['BurgerschAAp-tussenportfolio.pdf']);
await boot('docent.html','teacher');assert.match(get('#main').innerHTML,/href="handleiding.html"/);await boot('handleiding.html','teacher');assert.match(get('#main').innerHTML,/Beoordelingscriteria/);assert.equal(get('#main').innerHTML.match(/class="guide-case"/g).length,32);assert(get('#periode-8'));assert(get('#print-guide'));assert.match(get('#main').innerHTML,/docentmateriaal\/BurgerschAAp-docentenhandleiding\.pdf/);assert(!get('#news-alert'));
await boot('index.html','dashboard');ds=current();applyReleaseCode(ds,formatReleaseCode(32));for(const dossier of data.scenarios){ds.scenarios[dossier.id]=makeRecord(dossier);if(dossier.id!==data.scenarios.at(-1).id)ds.release.exported[dossier.id]=new Date().toISOString()}save(ds);
await boot('dashboard.html','dashboard');assert(!get('#celebrate'));assert(!get('#city-report-32'));assert.match(get('#main').innerHTML,/31 <small>\/ 32/);
await boot('portfolio.html?id='+data.scenarios.at(-1).id,'dashboard');await get('#export').handlers.click();assert(get('#dialog').open);assert.match(get('#dialog').innerHTML,/32 van 32/);assert.match(get('#dialog').innerHTML,/klAAs/);assert.deepEqual(downloads,['BurgerschAAp-portfolio-'+data.scenarios.at(-1).id+'.pdf']);
await boot('index.html','dashboard');assert.match(get('#main').innerHTML,/Gefeliciteerd/);assert(get('#intro-celebrate'));get('#intro-celebrate').click();assert(get('#dialog').open);await boot('dashboard.html','dashboard');assert(get('#celebrate'));assert(get('#city-report-32'));assert.match(get('#main').innerHTML,/Eindportfolio/);await get('#bundle-pdf').onclick();assert.deepEqual(downloads,['BurgerschAAp-eindportfolio.pdf']);
console.log('PASS: echte UI-handlers dashboard, locatiearchief, docentenhandleiding, tussenportfolio, laatste losse PDF, feestelijke afsluiting en eindportfolio.');

// v0.8.2: inspect every interview on the teacher page, including unreleased
// editions, without completing or writing any learner task or release.
users.preview=new Map();
await boot('docent.html','preview');
const teacherBefore=JSON.stringify([...users.preview]);
const ordered=sequence.map(([id])=>data.nieuws.items.find(n=>n.id===id));
for(let i=0;i<ordered.length;i++){
 const item=ordered[i];
 get('#teacher-select').onchange({target:{value:item.id}});
 get('#teacher-test-interview').click();
 assert(get('#dialog').open);
 assert(get('#dialog').innerHTML.includes(item.interview.beeld.asset));
 assert(get('#dialog').innerHTML.includes('TESTMODUS · '+(i+1)+' / 32'));
 assert(!get('#dialog').innerHTML.includes('scenario.html?id='));
 if(i>0)assert(get('#dialog').innerHTML.includes('docent.html?id='+ordered[i-1].id+'&amp;test=reportage'));
 else assert(!get('#dialog').innerHTML.includes('Vorige reportage'));
 if(i<31)assert(get('#dialog').innerHTML.includes('docent.html?id='+ordered[i+1].id+'&amp;test=reportage'));
 else assert(!get('#dialog').innerHTML.includes('Volgende reportage'));
 get('#interview-evidence').click();get('#interview-evidence').click();
 get('#interview-close').click();assert(!get('#dialog').open);
 assert.equal(JSON.stringify([...users.preview]),teacherBefore,'teacher preview must not modify storage');
}
await boot('docent.html?id='+ordered[31].id+'&test=reportage','preview');assert(get('#dialog').open);assert.match(get('#dialog').innerHTML,/32 \/ 32/);get('#interview-close').click();
get('#teacher-release').click();assert.equal(get('#teacher-release-code').value,formatReleaseCode(1));assert(!get('#release-select-2'));get('#teacher-test-release').click();assert(get('#dialog').open);
assert.equal(JSON.stringify([...users.preview]),teacherBefore);
await boot('journaal.html?id='+ordered[31].id+'&interview=1&test=reportage','preview');
assert(!get('#dialog').innerHTML.includes('TESTMODUS'));assert(!get('#dialog').innerHTML.includes(ordered[31].titel));assert(!get('#main').innerHTML.includes('Test reportage'));assert(!get('#main').innerHTML.includes(ordered[31].titel));
console.log('PASS docenttest: alle 32 reportages, navigatie, geen wijziging leerlingopslag/vrijgaven, leerlingroute blijft geblokkeerd.');
