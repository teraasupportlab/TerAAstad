import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as S from '../js/storage.js';
import {freshProgress,getChoice,complete,portfolioText,startSecond,comparisons,finishComparison,tally,isDone,formatVoteCode,parseVoteCode} from '../js/scenario.js';
const read=async n=>JSON.parse(await fs.readFile(new URL('../data/'+n+'.json',import.meta.url),'utf8'));
const [robots,locaties,scenarios]=await Promise.all(['robots','locaties','scenarios'].map(read));
const root=new URL('../',import.meta.url);
for(const data of [robots,locaties,scenarios])assert.equal(data.length,new Set(data.map(x=>x.id)).size);
for(const r of robots){await fs.access(new URL(r.afbeelding,root));assert(r.naam&&r.bio&&r.beroep);for(const rel of r.relaties)assert(robots.some(x=>x.id===rel))}
await fs.access(new URL('assets/logo/ter-aa-logo.png',root));
assert.equal(locaties.length,6);assert.equal(scenarios.length,32);assert.equal(robots.length,47);
assert.deepEqual(new Set(scenarios.map(s=>s.dimensie)),new Set(["Politiek-juridisch","Economisch","Sociaal-maatschappelijk","Vitaal burgerschap"]));
assert(scenarios.every(s=>s.toekomstThema));
for(const l of locaties){await fs.access(new URL(l.afbeelding,root));assert(robots.some(r=>r.id===l.robotId));assert(l.positie.x>=0&&l.positie.x<=100&&l.positie.y>=0&&l.positie.y<=100);for(const id of l.scenarioIds)assert(scenarios.some(s=>s.id===id))}
for(const f of ['index.html','stad.html','scenario.html','portfolio.html','journaal.html','krant.html','docent.html','dashboard.html','handleiding.html']){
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
const news=await read('nieuws');assert.equal(news.edities.length,28);for(const editie of news.edities)assert.equal(news.items.filter(n=>n.editie===editie.nummer).length,editie.nummer<=2?3:1);assert.equal(news.items.length,scenarios.length);
assert.equal(new Set(news.items.map(x=>x.id)).size,news.items.length);
for(const item of news.items){
 const s=scenarios.find(x=>x.id===item.id);assert(s&&item.locaties[0]===s.locatieId);assert(item.journaal&&item.alinea.length>=3&&item.titel);await fs.access(new URL(item.foto,root));
 for(const id of item.locaties)assert(locaties.some(l=>l.id===id));assert(locaties.find(l=>l.id===s.locatieId).scenarioIds.includes(s.id));
}
for(const dim of new Set(scenarios.map(s=>s.dimensie)))assert.equal(scenarios.filter(s=>s.dimensie===dim).length,8);
const used=new Set(scenarios.flatMap(s=>s.nodes.map(n=>n.spreker)));
for(const item of news.items){
 assert(item.interview.locatie&&item.interview.gesprek.length>=5);
 assert.equal(item.interview.gesprek[0].spreker,'reporteraa');assert(!item.interview.gesprek.some(t=>t.spreker==='journalistaa'));const b=item.interview.beeld;assert(b?.omschrijving);assert([0,1].includes(b.kolom)&&[0,1].includes(b.rij));await fs.access(new URL(b.asset,root));
 assert(new Set(item.interview.gesprek.map(t=>t.spreker)).size>=3);
 for(const t of item.interview.gesprek){assert(robots.some(r=>r.id===t.spreker)&&t.tekst);used.add(t.spreker)}
}
used.add('journalistaa'); // the studio anchor remains a separate role
assert.equal(used.size,47);assert.equal(new Set(news.items.map(n=>[n.interview.beeld.asset,n.interview.beeld.kolom,n.interview.beeld.rij].join('/'))).size,32);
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
 const option=s.nodes.find(n=>n.type==='choice').keuzes;
 const result=tally(s,Object.fromEntries(option.map((c,i)=>[c.id,i===0||i===1?4:1])));
 assert.equal(result.total,10);assert.deepEqual(parseVoteCode(s,formatVoteCode(s,result.counts)),result);assert.equal(parseVoteCode(s,''),null);assert.equal(parseVoteCode(s,'AA:wrong:1,2,3,4'),false);assert.equal(parseVoteCode(s,'AA:'+s.id+':0,0,0,0'),false);assert.equal(result.winners.length,2);
 assert.equal(tally(s,Object.fromEntries(option.map(c=>[c.id,0]))),null);
 assert.equal(tally(s,Object.fromEntries(option.map(c=>[c.id,-1]))),null);
 for(const choice of option){
  const progress=freshProgress(s);
  function fill(choice,suffix=''){progress.sources=s.bronnen.map(b=>b.id);progress.choice=choice.id;progress.node=s.nodes.find(n=>n.type==='end').id;progress.argument='Ik gebruikte de bronnen en woog verschillende belangen af.'+suffix;progress.own=choice.id==='eigen'?'Mijn eigen voorstel'+suffix:'';progress.reflection1='Ik dacht ook aan andere inwoners.';progress.reflection2='Ik wil meer informatie verzamelen.';}
  fill(choice);const data=S.blank();data.scenarios[s.id]=progress;
  assert(complete(progress,s));assert.equal(progress.status,'class');
  const first=structuredClone(progress.firstRound);
  assert(!complete(progress,s));assert(!startSecond(progress,s,{confirmed:false}));assert(!isDone(progress));
  assert(S.save(data));const restored=S.read(locaties,scenarios);assert.deepEqual(restored.scenarios[s.id].firstRound,first);assert.equal(restored.scenarios[s.id].status,'class');
  assert(startSecond(progress,s,{confirmed:true,result}));assert.equal(progress.argument,'');assert.equal(progress.choice,'');assert.deepEqual(progress.sources,[]);assert.equal(progress.node,s.startNode);assert.deepEqual(progress.firstRound,first);
  const next=option[(option.indexOf(choice)+1)%option.length];fill(next,' Na het debat denk ik anders.');
  assert(complete(progress,s));assert.equal(progress.status,'compare');assert.deepEqual(progress.firstRound,first);
  const rows=comparisons(s,progress);assert(rows.find(r=>r.key==='choice').changed);assert(rows.find(r=>r.key==='argument').changed);
  assert(!finishComparison(progress,s));for(const row of rows.filter(r=>r.changed))progress.explanations[row.key]='Het argument uit het debat veranderde mijn afweging.';
  assert(!finishComparison(progress,s));progress.explanations.final='Ik heb de andere standpunten gehoord en mijn argumentatie bijgesteld.';
  assert(finishComparison(progress,s));assert(isDone(progress));
  const clean=S.sanitize(JSON.parse(JSON.stringify(data)),locaties,scenarios);assert(isDone(clean.scenarios[s.id]));assert.deepEqual(clean.scenarios[s.id].firstRound,first);assert.deepEqual(clean.scenarios[s.id].secondRound,progress.secondRound);
  const report=portfolioText(s,clean.scenarios[s.id],locaties.find(l=>l.id===s.locatieId));for(const q of [choice.label,next.label,first.argument,progress.argument,progress.explanations.final,'Burgerschapsdimensie: '+s.dimensie,'Aansluitend thema (voorgenomen nieuwe eisen): '+s.toekomstThema,'Gedeelde hoogste uitslag'])assert(report.includes(q));
  console.log('PASS twee rondes + vergelijking + portfolio: '+s.id+' / '+choice.id);
  const legacy=S.blank();legacy.scenarios[s.id]={...first,version:s.versie,node:'reflectie',status:'completed'};
  const migrated=S.sanitize(legacy,locaties,scenarios).scenarios[s.id];assert.equal(migrated.status,'class');assert.deepEqual(migrated.firstRound,first);
  const invalid=S.blank();invalid.scenarios[s.id]={version:s.versie,status:'completed',node:'reflectie',choice:'eigen',sources:['onbekend'],argument:'',reflection1:'',reflection2:''};
  assert.equal(S.sanitize(invalid,locaties,scenarios).scenarios[s.id].status,'started');
 }
 const same=freshProgress(s);Object.assign(same,{choice:option[0].id,sources:[s.bronnen[0].id],argument:'Mijn argument',reflection1:'Mijn antwoord',reflection2:'Mijn antwoord 2'});
 complete(same,s);const before=structuredClone(same.firstRound);startSecond(same,s,{confirmed:true});Object.assign(same,before);complete(same,s);assert(comparisons(s,same).every(r=>!r.changed));
 same.explanations.final='Ik hoorde andere argumenten maar blijf bij mijn afweging.';assert(finishComparison(same,s));
}
assert.throws(()=>S.sanitize(null,locaties,scenarios));
console.log('PASS: alle 128 keuzeroutes, migratie oude voortgang, gelijkspel, lege tweede ronde, verplichte verschillen en ongewijzigde antwoorden.');
