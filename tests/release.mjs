import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {blank,sanitize,save,read,releaseFromStorageEvent,syncTestReset,resetTestData,isTestResetEvent,TEST_RESET_KEY,TEACHER_DRAFT_KEY} from '../js/storage.js';
import {freshProgress,complete,startSecond,finishComparison,isDone} from '../js/scenario.js';
import {sequence,releaseCount,releaseStatus,canOpen,formatReleaseCode,parseReleaseCode,applyReleaseCode,noteDownload,unreadIds,markRead,pendingAnnouncement,markAnnounced,publishedNews,readTeacherRelease,saveTeacherRelease} from '../js/release.js';
const get=n=>fs.readFile(new URL('../data/'+n+'.json',import.meta.url),'utf8').then(JSON.parse);
const [news,locaties,scenarios]=await Promise.all(['nieuws','locaties','scenarios'].map(get));
const ids=sequence.map(([id])=>id);
assert.equal(releaseCount,32);assert.deepEqual(ids,scenarios.map(s=>s.id));assert.deepEqual(ids,news.items.map(s=>s.id));
let state=blank();
assert.deepEqual(releaseStatus(state).availableIds,[ids[0]]);
assert.equal(pendingAnnouncement(state),ids[0]);
assert(markAnnounced(state,ids[0]));assert.equal(pendingAnnouncement(state),null);
assert.deepEqual(unreadIds(state),[ids[0]]);
assert(markRead(state,ids[0]));assert.deepEqual(unreadIds(state),[]);
assert(!markRead(state,ids[1]));assert(!noteDownload(state,ids[0]));
assert.equal(parseReleaseCode(' AA-NIEUWS-02-k7m4 '),2);
assert.equal(parseReleaseCode('AA:buurthuis-01:1,2,3,4'),null);
assert.deepEqual(applyReleaseCode(state,'wrong'),{ok:false,changed:false});
for(let i=1;i<=releaseCount;i++)assert.equal(parseReleaseCode(formatReleaseCode(i)),i);
assert.equal(formatReleaseCode(0),'');assert.equal(formatReleaseCode(releaseCount+1),'');
const done=s=>{
 const p=freshProgress(s);
 const fill=()=>Object.assign(p,{sources:[s.bronnen[0].id],choice:s.nodes.find(n=>n.type==='choice').keuzes[0].id,argument:'Onderbouwd voorstel',reflection1:'Reflectie A',reflection2:'Reflectie B'});
 fill();assert(complete(p,s));assert(startSecond(p,s,{confirmed:true}));fill();assert(complete(p,s));p.explanations.final='Alle standpunten afgewogen.';assert(finishComparison(p,s));return p;
};
// Cumulative code can be accepted ahead of the lesson; it cannot bypass personal progress.
assert(applyReleaseCode(state,formatReleaseCode(3)).changed);
assert.deepEqual(releaseStatus(state).availableIds,[ids[0]]);
assert.equal(publishedNews(news,state).items.length,1);
assert(!applyReleaseCode(state,formatReleaseCode(2)).changed);
assert(!canOpen(state,ids[2]));
state.scenarios[ids[0]]=done(scenarios[0]);
assert.equal(releaseStatus(state).activeId,ids[0]); // PDF still required
assert(!canOpen(state,ids[1]));
assert(noteDownload(state,ids[0]));
assert.equal(releaseStatus(state).activeId,ids[1]);
assert.equal(pendingAnnouncement(state),ids[1]);
assert.equal(publishedNews(news,state).defaultId,ids[1]);
assert.deepEqual(publishedNews(news,state).edities.map(e=>e.nummer),[1,2]);
assert.deepEqual(publishedNews(news,state).items.map(x=>x.id),ids.slice(0,2));
assert(!canOpen(state,ids[2]));
assert(markAnnounced(state,ids[1]));assert(markRead(state,ids[1]));
const restored=sanitize(JSON.parse(JSON.stringify(state)),locaties,scenarios);
assert.deepEqual(restored.release,state.release);
state=restored;
assert.equal(pendingAnnouncement(state),null);
for(let i=1;i<releaseCount;i++){
 const id=ids[i];if(i>=3){
  assert(releaseStatus(state).waiting);assert(!canOpen(state,id));assert.equal(pendingAnnouncement(state),null);
  assert(applyReleaseCode(state,formatReleaseCode(i+1)).changed);
 }
 assert.equal(releaseStatus(state).activeId,id);assert(canOpen(state,id));
 if(i!==1){assert.equal(pendingAnnouncement(state),id);assert(markAnnounced(state,id));assert.notEqual(unreadIds(state).length,0);assert(markRead(state,id));}
 assert.deepEqual(publishedNews(news,state).items.map(x=>x.id),ids.slice(0,i+1));
 state.scenarios[id]=done(scenarios[i]);assert(!clearedByDownloadYet(state,id));
 assert(noteDownload(state,id));assert(!noteDownload(state,'unknown'));
 assert(releaseStatus(state).availableIds.includes(id));
}
function clearedByDownloadYet(st,id){return st.release.exported[id]!==undefined}
assert(releaseStatus(state).finished);assert.equal(pendingAnnouncement(state),null);assert.equal(publishedNews(news,state).items.length,releaseCount);assert.deepEqual(unreadIds(state),[]);
assert(!applyReleaseCode(state,formatReleaseCode(1)).changed);
const bad=blank();bad.release={through:999,seen:['unknown',ids[0],ids[0]],announced:['unknown'],exported:{[ids[1]]:'2026-12-27T09:00:00Z'},legacyAccess:[ids[2]],legacyDone:[ids[2]]};
const sanitized=sanitize(bad,locaties,scenarios);assert.equal(sanitized.release.through,releaseCount);assert.deepEqual(sanitized.release.seen,[ids[0]]);assert.deepEqual(sanitized.release.exported,{});assert.deepEqual(sanitized.release.legacyAccess,[]);assert.deepEqual(sanitized.release.legacyDone,[]);
assert.deepEqual(releaseStatus(sanitized).availableIds,[ids[0]]);
// Upgrade v0.5.0: completed work is retained and a later case stays locked until its turn.
const old=blank();delete old.release;old.scenarios[ids[0]]=done(scenarios[0]);old.scenarios[ids[3]]=freshProgress(scenarios[3]);
const migrated=sanitize(old,locaties,scenarios);
assert(isDone(migrated.scenarios[ids[0]]));assert.equal(migrated.release.exported[ids[0]],undefined);assert.deepEqual(migrated.release.legacyDone,[ids[0]]);
assert.deepEqual(releaseStatus(migrated).availableIds,[ids[0]]);assert(releaseStatus(migrated).waiting);assert(!canOpen(migrated,ids[3]));assert(migrated.scenarios[ids[3]]);assert(!canOpen(migrated,ids[4]));
assert(applyReleaseCode(migrated,formatReleaseCode(2)).changed);assert.equal(releaseStatus(migrated).activeId,ids[1]);
const store=new Map();const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
globalThis.localStorage=storage;
assert.equal(readTeacherRelease(),1);assert(saveTeacherRelease(2));assert.equal(readTeacherRelease(),2);
assert(save(migrated));assert.equal(read(locaties,scenarios).release.through,2);assert(saveTeacherRelease(3));assert.equal(read(locaties,scenarios).release.through,2,'Teacher progression must not alter student release state.');
assert(!saveTeacherRelease(releaseCount+1));assert(saveTeacherRelease(1));assert.equal(readTeacherRelease(),1);assert.equal(read(locaties,scenarios).release.through,2);
console.log('PASS: alle 32 vrijgaven, cumulatieve codes, blokkering tot PDF, meldingen, archief, migratie en gescheiden docent-/leerlingopslag.');

const stale=read(locaties,scenarios),otherTab=read(locaties,scenarios);
assert(applyReleaseCode(otherTab,formatReleaseCode(4)).changed);assert(save(otherTab));
const event={key:'burgerschAAp.progress.v1',newValue:JSON.stringify(otherTab)};
assert(releaseFromStorageEvent(event,stale));assert.equal(stale.release.through,4);
const older=blank();assert(save(older));assert.equal(read(locaties,scenarios).release.through,4);
assert(save(blank(),{replace:true}));assert.equal(read(locaties,scenarios).release.through,1);
console.log('PASS vrijgavecode in tweede tabblad, monotone opslag en bewuste back-upvervanging.');

// The former v0.6.0 migration exception must never expose an early dossier.
const old06=blank();old06.scenarios[ids[2]]=freshProgress(scenarios[2]);
old06.scenarios[ids[2]].argument='Bewaarde testantwoorden';
old06.release.legacyAccess=[ids[2]];old06.release.seen=[ids[2]];old06.release.announced=[ids[2]];
const fixed=sanitize(old06,locaties,scenarios);
assert.equal(fixed.scenarios[ids[2]].argument,'Bewaarde testantwoorden');
assert.deepEqual(fixed.release.legacyAccess,[]);assert(!canOpen(fixed,ids[2]));assert(!fixed.release.seen.includes(ids[2]));
assert(applyReleaseCode(fixed,formatReleaseCode(3)).changed);assert(!canOpen(fixed,ids[2]));
for(let i=0;i<2;i++){fixed.scenarios[ids[i]]=done(scenarios[i]);assert(noteDownload(fixed,ids[i]));}
assert(canOpen(fixed,ids[2]));assert.equal(pendingAnnouncement(fixed),ids[2]);assert.equal(fixed.scenarios[ids[2]].argument,'Bewaarde testantwoorden');
const completedEarly=blank();completedEarly.scenarios[ids[2]]=done(scenarios[2]);completedEarly.release.legacyDone=[ids[2]];
applyReleaseCode(completedEarly,formatReleaseCode(3));assert(!canOpen(completedEarly,ids[2]));
console.log('PASS strikte volgorde met bestaande oude testantwoorden; geen voortijdig bereikbaar dilemma 3.');

const session=new Map();globalThis.sessionStorage={getItem:k=>session.get(k)??null,setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)};
assert(syncTestReset());const staleState=read(locaties,scenarios);assert(save(staleState));
sessionStorage.setItem(TEACHER_DRAFT_KEY,'{"test":1}');saveTeacherRelease(5);
localStorage.removeItem('burgerschAAp.progress.v1');localStorage.removeItem('burgerschAAp.teacher.release.v1');
localStorage.setItem(TEST_RESET_KEY,'remote-reset');
assert(isTestResetEvent({key:TEST_RESET_KEY,oldValue:null,newValue:'remote-reset'}));
assert(!save(staleState));assert(syncTestReset());assert.equal(sessionStorage.getItem(TEACHER_DRAFT_KEY),null);
assert.deepEqual(read(locaties,scenarios),blank());assert.equal(readTeacherRelease(),1);
assert(resetTestData());assert.deepEqual(read(locaties,scenarios),blank());
console.log('PASS reset in ander tabblad: oude data kan niet teruggeschreven worden.');
