import {freshProgress,validRound,tally,comparisons,finishComparison} from './scenario.js?v=0.6.1';
import {blankRelease,cleanRelease,mergeReleaseCode,TEACHER_KEY} from './release.js?v=0.6.1';
const KEY='burgerschAAp.progress.v1';
export const TEST_RESET_KEY='burgerschAAp.test.reset.v1';
export const TEACHER_DRAFT_KEY='burgerschAAp.teacher.v1';
const RESET_SEEN_KEY='burgerschAAp.test.reset.seen.v1';
let resetEpoch;
export function syncTestReset(){
 try{
  const epoch=localStorage.getItem(TEST_RESET_KEY)||'';
  if(epoch&&sessionStorage.getItem(RESET_SEEN_KEY)!==epoch){
    sessionStorage.removeItem(TEACHER_DRAFT_KEY);
    sessionStorage.setItem(RESET_SEEN_KEY,epoch);
  }
  resetEpoch=epoch;return true;
 }catch{return false;}
}
export function isTestResetEvent(event){return event.key===TEST_RESET_KEY&&event.newValue!==event.oldValue}
export function resetTestData(){
 try{
  localStorage.removeItem(KEY);localStorage.removeItem(TEACHER_KEY);
  sessionStorage.removeItem(TEACHER_DRAFT_KEY);
  const stamp=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  localStorage.setItem(TEST_RESET_KEY,stamp);
  sessionStorage.setItem(RESET_SEEN_KEY,stamp);
  resetEpoch=stamp;return true;
 }catch{return false;}
}
export const blank=()=>({schemaVersion:1,visited:{},scenarios:{},news:{opened:{},listened:{}},release:blankRelease()});
const text=(v,max=4000)=>typeof v==='string'?v.slice(0,max):'';
const iso=v=>typeof v==='string' && /^\d{4}-\d{2}-\d{2}T/.test(v) && !Number.isNaN(Date.parse(v))?v:'';
function round(p,s){
 const choice=s.nodes.find(n=>n.type==='choice').keuzes.find(c=>c.id===p?.choice);
 return {sources:Array.isArray(p?.sources)?[...new Set(p.sources.filter(id=>s.bronnen.some(b=>b.id===id)))]:[],choice:choice?.id||'',argument:text(p?.argument),own:choice?.id==='eigen'?text(p?.own):'',reflection1:text(p?.reflection1),reflection2:text(p?.reflection2),startedAt:iso(p?.startedAt)||new Date().toISOString(),completedAt:iso(p?.completedAt)};
}
export function sanitize(raw,locaties,scenarios){
 if(!raw||raw.schemaVersion!==1||typeof raw.visited!=='object'||!raw.visited||typeof raw.scenarios!=='object'||!raw.scenarios)throw Error('Dit is geen geldige BurgerschAAp-back-up (schema 1).');
 const data=blank();
 for(const l of locaties){const v=raw.visited[l.id];if(iso(v))data.visited[l.id]=v;}
 for(const s of scenarios){
   for(const k of ['opened','listened']){const t=raw.news?.[k]?.[s.id];if(iso(t))data.news[k][s.id]=t}
   const old=raw.scenarios[s.id];if(!old||old.version!==s.versie)continue;
   const p={...freshProgress(s),...round(old,s)};
   const n=s.nodes.find(n=>n.id===old.node);
   p.node=n?.id||s.startNode;
   if(['outcome','end'].includes(n?.type)){
     const c=s.nodes.find(n=>n.type==='choice').keuzes.find(k=>k.id===p.choice);
     if(!c||!p.argument.trim()||!p.sources.length||(c.id==='eigen'&&!p.own.trim()))p.node=s.nodes.find(n=>n.type==='choice').id;
     else if(n.type==='outcome')p.node=c.nextNode;
   }
   const first=round(old.firstRound,s),second=round(old.secondRound,s);
   if(validRound(s,first)){p.firstRound=first;p.status='class';}
   // Voltooide v0.1–0.3 opdrachten zijn voortaan de eerste invulling.
   else if(['completed','revised'].includes(old.status)&&!old.firstRound&&validRound(s,p)){p.firstRound=round(old,s);p.status='class';}
   if(p.firstRound&&old.classroom?.confirmed===true&&iso(old.classroom.at)){
     p.classroom={confirmed:true,at:old.classroom.at,result:tally(s,old.classroom.result?.counts)};
     p.status='second';
     if(validRound(s,second)&&['compare','completed'].includes(old.status)){
       p.secondRound=second;Object.assign(p,second);p.status='compare';
       for(const k of ['choice','own','argument','reflection1','reflection2','final'])p.explanations[k]=text(old.explanations?.[k]);
       p.compareIndex=Math.max(0,Math.min(comparisons(s,p).length,Number.isInteger(old.compareIndex)?old.compareIndex:0));
       if(old.status==='completed'&&finishComparison(p,s))p.completedAt=iso(old.completedAt)||p.completedAt;
     }
   }
   data.scenarios[s.id]=p;
 }
 data.release=cleanRelease(raw.release,data.scenarios);
 return data;
}
export function read(locaties,scenarios){try{const value=localStorage.getItem(KEY);return value?sanitize(JSON.parse(value),locaties,scenarios):blank();}catch{return blank();}}
export function save(value,{replace=false}={}){try{
 // Do not allow a stale open tab to restore pre-reset student data.
 if(resetEpoch!==undefined&&(localStorage.getItem(TEST_RESET_KEY)||'')!==resetEpoch)return false;
 if(!replace){try{mergeReleaseCode(value,JSON.parse(localStorage.getItem(KEY))?.release)}catch{}}
 localStorage.setItem(KEY,JSON.stringify(value));return true;
}catch{return false;}}
export function releaseFromStorageEvent(event,state){if(event.key!==KEY||!event.newValue)return false;try{return mergeReleaseCode(state,JSON.parse(event.newValue)?.release)}catch{return false}}
export function clear(){try{localStorage.removeItem(KEY);return true;}catch{return false;}}
export function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
