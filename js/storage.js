const KEY='burgerschAAp.progress.v1';
export const blank=()=>({schemaVersion:1,visited:{},scenarios:{},news:{opened:{},listened:{}}});
const text=(v,max=4000)=>typeof v==='string'?v.slice(0,max):'';
const iso=v=>typeof v==='string' && /^\d{4}-\d{2}-\d{2}T/.test(v) && !Number.isNaN(Date.parse(v))?v:'';
export function sanitize(raw,locaties,scenarios){
  if(!raw||raw.schemaVersion!==1||typeof raw.visited!=='object'||!raw.visited||typeof raw.scenarios!=='object'||!raw.scenarios)throw Error('Dit is geen geldige BurgerschAAp-back-up (schema 1).');
  const data=blank();
  for(const l of locaties){const v=raw.visited[l.id];if(iso(v))data.visited[l.id]=v;}
  for(const s of scenarios){
    for(const k of ['opened','listened']){const t=raw.news?.[k]?.[s.id];if(iso(t))data.news[k][s.id]=t}
    const p=raw.scenarios[s.id];if(!p||p.version!==s.versie)continue;
    const choiceNode=s.nodes.find(n=>n.type==='choice');
    const choice=choiceNode?.keuzes.find(c=>c.id===p.choice);
    const validNode=s.nodes.some(n=>n.id===p.node);
    const sources=Array.isArray(p.sources)?[...new Set(p.sources.filter(id=>s.bronnen.some(b=>b.id===id)))]:[];
    const status=['started','completed','revised'].includes(p.status)?p.status:'started';
    const nodeObj=s.nodes.find(n=>n.id===p.node);
    const validCompletion=choice && text(p.argument).trim() && text(p.reflection1).trim() && text(p.reflection2).trim() && (choice.id!=='eigen'||text(p.own).trim()) && sources.length>0;
    const isComplete=['completed','revised'].includes(status)&&validCompletion;
    let node=isComplete?(s.nodes.find(n=>n.type==='end')?.id||s.startNode):validNode?p.node:s.startNode;
    if((nodeObj?.type==='outcome'||nodeObj?.type==='end')&&(!choice||!text(p.argument).trim()||!sources.length||(choice.id==='eigen'&&!text(p.own).trim())))node=choiceNode?.id||s.startNode;
    else if(nodeObj?.type==='outcome')node=choice.nextNode;
    const revisions=Math.min(999,Math.max(0,Number.isInteger(p.revisions)?p.revisions:0));
    data.scenarios[s.id]={version:s.versie,status:isComplete?(revisions?'revised':'completed'):'started',node,sources,choice:choice?.id||'',argument:text(p.argument),own:text(p.own),reflection1:text(p.reflection1),reflection2:text(p.reflection2),startedAt:iso(p.startedAt)||new Date().toISOString(),completedAt:isComplete?(iso(p.completedAt)||new Date().toISOString()):'',revisions};
  }
  return data;
}
export function read(locaties,scenarios){try{const value=localStorage.getItem(KEY);return value?sanitize(JSON.parse(value),locaties,scenarios):blank();}catch{return blank();}}
export function save(value){try{localStorage.setItem(KEY,JSON.stringify(value));return true;}catch{return false;}}
export function clear(){try{localStorage.removeItem(KEY);return true;}catch{return false;}}
export function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
