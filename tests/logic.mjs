import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as S from '../js/storage.js';
import {freshProgress,getChoice,statusLabel,complete,portfolioText} from '../js/scenario.js';
const read=async n=>JSON.parse(await fs.readFile(new URL('../data/'+n+'.json',import.meta.url),'utf8'));
const [robots,locaties,scenarios]=await Promise.all(['robots','locaties','scenarios'].map(read));
const root=new URL('../',import.meta.url);
for(const data of [robots,locaties,scenarios])assert.equal(data.length,new Set(data.map(x=>x.id)).size);
for(const r of robots){await fs.access(new URL(r.afbeelding,root));assert(r.naam&&r.bio&&r.beroep);for(const rel of r.relaties)assert(robots.some(x=>x.id===rel))}
await fs.access(new URL('assets/logo/ter-aa-logo.png',root));
assert.equal(locaties.length,6);assert.equal(scenarios.length,3);
for(const l of locaties){await fs.access(new URL(l.afbeelding,root));assert(robots.some(r=>r.id===l.robotId));assert(l.positie.x>=0&&l.positie.x<=100&&l.positie.y>=0&&l.positie.y<=100);for(const id of l.scenarioIds)assert(scenarios.some(s=>s.id===id))}
for(const f of ['index.html','stad.html','scenario.html','portfolio.html','journaal.html','krant.html']){
 const content=await fs.readFile(new URL(f,root),'utf8');
 for(const m of content.matchAll(/(?:href|src)="([^"#?]+)(?:[#?][^"]*)?"/g))await fs.access(new URL(m[1],root));
 assert(content.includes('lang="nl"')&&content.includes('name="viewport"'));
}
console.log('PASS: alle HTML/CSS/JS-bestandsverwijzingen, logo, robotbeelden, locatie- en robotrelaties.');
const mapAsset=await fs.readFile(new URL('assets/stad/terAAstad.webp',root));
assert.equal(mapAsset.toString('ascii',8,12),'WEBP');
const rectangles=locaties.map(l=>({id:l.id,left:l.positie.x-14,right:l.positie.x+14,top:l.positie.y-24,bottom:l.positie.y+8}));
for(const r of rectangles)assert(r.left>=0&&r.right<=100&&r.top>=0&&r.bottom<=100);
for(let i=0;i<rectangles.length;i++)for(let j=i+1;j<rectangles.length;j++){const a=rectangles[i],b=rectangles[j];assert(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top,'Klikgebieden overlappen: '+a.id+' / '+b.id)}
console.log('PASS: kaartbestand en zes niet-overlappende klikgebieden binnen kaartgrenzen.');
const news=await read('nieuws');assert.equal(news.items.length,scenarios.length);
assert.equal(new Set(news.items.map(x=>x.id)).size,news.items.length);
for(const item of news.items){
 const s=scenarios.find(x=>x.id===item.id);assert(s&&item.locaties[0]===s.locatieId);assert(item.journaal&&item.alinea.length>=3&&item.titel);await fs.access(new URL(item.foto,root));
 for(const id of item.locaties)assert(locaties.some(l=>l.id===id));assert(locaties.find(l=>l.id===s.locatieId).scenarioIds.includes(s.id));
}
await fs.access(new URL('assets/nieuws/studio.webp',root));
const old={schemaVersion:1,visited:{wonen:'2026-12-27T06:00:00.000Z'},scenarios:{}};
assert.deepEqual(S.sanitize(old,locaties,scenarios).news,{opened:{},listened:{}});
const progressNews=S.blank();progressNews.news.opened['plein-01']='2026-12-27T06:00:00.000Z';progressNews.news.listened['bericht-01']='2026-12-27T06:00:00.000Z';progressNews.news.listened['onbekend']='2026-12-27T06:00:00.000Z';
const cleanedNews=S.sanitize(progressNews,locaties,scenarios);
assert(cleanedNews.news.opened['plein-01']&&cleanedNews.news.listened['bericht-01']);assert(!cleanedNews.news.listened['onbekend']);
console.log('PASS: nieuwsberichten, afbeeldingsbestanden, koppeling met juiste locaties, backwards-compatible nieuwsopslag.');
const map=new Map();
globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
const visited=S.blank();visited.visited.wonen='2026-12-27T06:00:00.000Z';
assert(S.save(visited));assert.deepEqual(S.read(locaties,scenarios),visited);assert(S.clear());assert.deepEqual(S.read(locaties,scenarios),S.blank());
for(const s of scenarios){
 assert(locaties.some(l=>l.id===s.locatieId));assert.equal(s.nodes.length,new Set(s.nodes.map(n=>n.id)).size);assert.equal(s.bronnen.length,new Set(s.bronnen.map(b=>b.id)).size);
 const queue=[s.startNode],seen=new Set();while(queue.length){const id=queue.pop();if(seen.has(id))continue;seen.add(id);const n=s.nodes.find(x=>x.id===id);assert(n);assert(robots.some(r=>r.id===n.spreker));const next=[...(n.nextNode?[n.nextNode]:[]),...(n.keuzes||[]).map(k=>k.nextNode)];assert(next.length||n.type==='end');queue.push(...next)}assert.equal(seen.size,s.nodes.length);
 const nodeOf=t=>s.nodes.find(n=>n.type===t);for(const choice of nodeOf('choice').keuzes){
  const progress=freshProgress(s);let n=s.nodes.find(n=>n.id===s.startNode);
  assert.equal(n.type,'context');n=s.nodes.find(x=>x.id===n.nextNode);assert.equal(n.type,'sources');
  progress.sources=s.bronnen.map(b=>b.id);n=s.nodes.find(x=>x.id===n.nextNode);assert.equal(n.type,'choice');
  progress.node=n.id;progress.choice=choice.id;progress.argument='Ik gebruikte de begroting en woog verschillende belangen af.';if(choice.id==='eigen')progress.own='Ik stel extra overleg en een veilige tijdelijke maatregel voor.';
  assert.equal(getChoice(s,progress),choice);n=s.nodes.find(x=>x.id===choice.nextNode);assert.equal(n.type,'outcome');progress.node=n.id;
  const data=S.blank();data.scenarios[s.id]=progress;data.visited[s.locatieId]=new Date().toISOString();
  assert(S.save(data));const restored=S.read(locaties,scenarios);assert.equal(restored.scenarios[s.id].node,choice.nextNode);
  n=s.nodes.find(x=>x.id===n.nextNode);assert.equal(n.type,'end');progress.node=n.id;progress.reflection1='Ik dacht ook aan de vrijwilligers.';progress.reflection2='Ik wil kosten en veiligheid verder onderzoeken.';complete(progress);
  const clean=S.sanitize(JSON.parse(JSON.stringify(data)),locaties,scenarios);assert.equal(clean.scenarios[s.id].status,'completed');assert.equal(clean.scenarios[s.id].choice,choice.id);
  const report=portfolioText(s,clean.scenarios[s.id],locaties.find(l=>l.id===s.locatieId));for(const q of [choice.label,progress.argument,progress.reflection1,progress.reflection2,s.bronnen[0].titel])assert(report.includes(q));if(choice.id==='eigen')assert(report.includes(progress.own));
  assert(S.clear());assert.equal(Object.keys(S.read(locaties,scenarios).scenarios).length,0);
  assert(S.save(clean));assert.equal(S.read(locaties,scenarios).scenarios[s.id].choice,choice.id);
  console.log('PASS route '+s.id+' / '+choice.id+': bron → keuze → gevolg → reflectie; opslaan, herladen, JSON-import, verslag.');
  const revision=freshProgress(s,1);revision.node=n.id;revision.sources=progress.sources;revision.choice=choice.id;revision.argument=progress.argument;revision.own=progress.own;revision.reflection1=progress.reflection1;revision.reflection2=progress.reflection2;complete(revision);assert.equal(statusLabel(revision.status),'Herzien');
 }
 const invalid=S.blank();invalid.scenarios[s.id]={version:s.versie,status:'completed',node:'reflectie',choice:'eigen',sources:['onbekend'],argument:'',reflection1:'',reflection2:''};invalid.visited.onbekend='2026-12-27T06:00:00.000Z';
 const safe=S.sanitize(invalid,locaties,scenarios);assert.equal(safe.scenarios[s.id].status,'started');assert.equal(safe.scenarios[s.id].sources.length,0);assert.equal(Object.keys(safe.visited).length,0);
}
assert.throws(()=>S.sanitize({schemaVersion:2},locaties,scenarios));assert.throws(()=>S.sanitize(null,locaties,scenarios));assert.throws(()=>S.sanitize({schemaVersion:1},locaties,scenarios));
globalThis.localStorage={getItem(){throw Error()},setItem(){throw Error()},removeItem(){throw Error()}};
assert.deepEqual(S.read(locaties,scenarios),S.blank());assert.equal(S.save(S.blank()),false);assert.equal(S.clear(),false);
console.log('PASS: herziening, ongeldige import geweigerd, onbekende IDs genegeerd, niet-beschikbare opslag afgehandeld.');
console.log('Alle logische tests geslaagd; geen browsertest in dit script.');
