// Fixed sequence. Append future dilemmas; never change earlier IDs or published codes.
// Codes are classroom coordination on a static site, not authentication or encryption.
import {isDone} from './scenario.js?v=0.6.0';
export const sequence=[
 ['buurthuis-01','START'],
 ['plein-01','K7M4'],
 ['bericht-01','R2V9'],
 ['rooster-01','H6P3'],
 ['telefoon-01','W8F2'],
 ['camera-01','D4N7']
];
export const releaseCount=sequence.length;
export const blankRelease=()=>({through:1,seen:[],announced:[],exported:{},legacyAccess:[],legacyDone:[]});
const validId=id=>sequence.some(([v])=>v===id);
const cleanList=v=>Array.isArray(v)?[...new Set(v.filter(validId))]:[];
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(v)&&Number.isFinite(Date.parse(v));
export function cleanRelease(raw,records){
 const r=blankRelease();
 if(raw&&typeof raw==='object'){
  if(Number.isInteger(raw.through))r.through=Math.max(1,Math.min(releaseCount,raw.through));
  r.seen=cleanList(raw.seen);r.announced=cleanList(raw.announced);
  r.legacyAccess=cleanList(raw.legacyAccess).filter(id=>records[id]);
  r.legacyDone=cleanList(raw.legacyDone).filter(id=>isDone(records[id]));
  for(const [id] of sequence)if(isDone(records[id])&&validDate(raw.exported?.[id]))r.exported[id]=raw.exported[id];
 }else{
  // Existing work must remain accessible. Old completed portfolios do not have a
  // download flag: treat them as finished without inventing a download timestamp.
  r.legacyAccess=sequence.map(([id])=>id).filter(id=>records[id]);
  r.legacyDone=r.legacyAccess.filter(id=>isDone(records[id]));
  r.seen=[...r.legacyAccess];r.announced=[...r.legacyAccess];
 }
 return r;
}
export function cleared(state,id){return isDone(state.scenarios[id])&&Boolean(state.release.exported[id]||state.release.legacyDone.includes(id))}
export function releaseStatus(state){
 const r=state.release;
 const first=sequence.findIndex(([id])=>!cleared(state,id));
 const nextId=first<0?null:sequence[first][0];
 const activeId=first>=0&&first<r.through?nextId:null;
 // Legacy exceptions and completed evidence are always available for review.
 const availableIds=sequence.map(([id])=>id).filter(id=>cleared(state,id)||r.legacyAccess.includes(id)||id===activeId);
 return {activeId,nextId,availableIds,finished:first<0,waiting:first>=r.through,position:first<0?releaseCount:first+1};
}
export function canOpen(state,id){return releaseStatus(state).availableIds.includes(id)}
export function formatReleaseCode(count){
 const item=sequence[count-1];return item?'AA-NIEUWS-'+String(count).padStart(2,'0')+'-'+item[1]:'';
}
export function parseReleaseCode(value){
 const normalized=String(value??'').trim().toUpperCase();
 const i=sequence.findIndex((_,index)=>formatReleaseCode(index+1)===normalized);
 return i<0?null:i+1;
}
export function applyReleaseCode(state,code){
 const n=parseReleaseCode(code);
 if(n===null)return {ok:false,changed:false};
 const prev=state.release.through;
 state.release.through=Math.max(prev,n);
 return {ok:true,changed:state.release.through>prev,through:state.release.through};
}
export function noteDownload(state,id,at=new Date().toISOString()){
 if(!canOpen(state,id)||!isDone(state.scenarios[id])||!validDate(at))return false;
 state.release.exported[id] ||= at;return true;
}
export function unreadIds(state){
 return releaseStatus(state).availableIds.filter(id=>!cleared(state,id)&&!state.release.seen.includes(id));
}
export function markRead(state,id){
 if(!canOpen(state,id)||state.release.seen.includes(id))return false;
 state.release.seen.push(id);return true;
}
export function pendingAnnouncement(state){
 const {activeId}=releaseStatus(state);
 return activeId&&!state.release.announced.includes(activeId)&&!state.release.seen.includes(activeId)?activeId:null;
}
export function markAnnounced(state,id){
 if(!canOpen(state,id)||state.release.announced.includes(id))return false;
 state.release.announced.push(id);return true;
}
// Each released item has its own edition. Keep the existing news text and visuals.
export function publishedNews(news,state){
 const {activeId,availableIds,waiting,finished}=releaseStatus(state);
 const items=sequence.map(([id],i)=>{
  const item=news.items.find(n=>n.id===id);
  return item&&availableIds.includes(id)?{...item,editie:i+1}:null;
 }).filter(Boolean);
 // A migrated learner may wait for a code with no accessible item except their
 // old work; initial release / archive guarantees at least one item in normal use.
 const edities=items.map(item=>{
  const original=news.items.find(n=>n.id===item.id);
  const old=news.edities.find(e=>e.nummer===original.editie)||news.editie;
  return {...old,nummer:item.editie,intro:'Nieuws uit TerAAstad · één dilemma per editie',strip:'BURGERSCHAP · TERAASTAD · NIEUWS'};
 });
 return {...news,items,edities,editie:edities[0],defaultId:activeId||items.at(-1)?.id,waiting,finished};
}
// A shared link may open a second tab. Preserve accepted codes when the student
// later returns to the first tab. Lesson answers themselves remain single-tab.
export function mergeReleaseCode(state,rawRelease){
 const n=rawRelease?.through;
 if(!Number.isInteger(n)||n<1||n>releaseCount||n<=state.release.through)return false;
 state.release.through=n;return true;
}
const TEACHER_KEY='burgerschAAp.teacher.release.v1';
export function readTeacherRelease(store=globalThis.localStorage){
 try{const n=Number(store.getItem(TEACHER_KEY));return Number.isInteger(n)&&n>=1&&n<=releaseCount?n:1}catch{return 1}
}
export function saveTeacherRelease(n,store=globalThis.localStorage){
 if(!Number.isInteger(n)||n<1||n>releaseCount)return false;
 try{store.setItem(TEACHER_KEY,String(n));return true}catch{return false}
}
