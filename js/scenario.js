const timestamp=()=>new Date().toISOString();
export const fields=['choice','own','argument','reflection1','reflection2'];
export const choices=s=>s.nodes.find(n=>n.type==='choice').keuzes;
export function freshProgress(s){return {version:s.versie,status:'started',node:s.startNode,sources:[],choice:'',argument:'',own:'',reflection1:'',reflection2:'',startedAt:timestamp(),completedAt:'',firstRound:null,secondRound:null,classroom:null,explanations:{},compareIndex:0};}
export function getChoice(s,p){return choices(s).find(k=>k.id===p?.choice);}
export function statusLabel(status){return ({started:'Eerste mening',class:'Klassikale les',second:'Tweede mening',compare:'Verklaren',completed:'Afgerond',revised:'Afgerond'})[status]||'Nog niet gestart';}
export const isDone=p=>p?.status==='completed'&&!!p.firstRound&&!!p.secondRound;
export function validRound(s,p){return !!(getChoice(s,p)&&p.sources?.length&&p.argument?.trim()&&p.reflection1?.trim()&&p.reflection2?.trim()&&(p.choice!=='eigen'||p.own?.trim()));}
export function snapshot(p){return {sources:[...p.sources],choice:p.choice,own:p.choice==='eigen'?p.own:'',argument:p.argument,reflection1:p.reflection1,reflection2:p.reflection2,startedAt:p.startedAt,completedAt:timestamp()};}
export function complete(p,s){
 if(!validRound(s,p))return false;
 if(p.status==='started'){p.firstRound=snapshot(p);p.status='class';return true;}
 if(p.status==='second'){p.secondRound=snapshot(p);p.status='compare';p.compareIndex=0;return true;}
 return false;
}
export function startSecond(p,s,classroom){
 if(p.status!=='class'||!p.firstRound||!classroom?.confirmed)return false;
 const fresh=freshProgress(s);
 for(const k of ['node','sources','choice','argument','own','reflection1','reflection2','startedAt','completedAt'])p[k]=fresh[k];
 p.classroom={confirmed:true,at:timestamp(),result:classroom.result||null};p.status='second';return true;
}
const normalize=v=>String(v??'').trim().replace(/\s+/g,' ');
export function comparisons(s,p){
 if(!p.firstRound||!p.secondRound)return [];
 const qs=s.nodes.find(n=>n.type==='end').reflectievragen;
 const names={choice:'Welk voorstel kies je?',own:'Mijn eigen voorstel',argument:'Waarom kies je dit? Welke bron gebruik je?',reflection1:qs[0],reflection2:qs[1]};
 return fields.filter(k=>k!=='own'||[p.firstRound.choice,p.secondRound.choice].includes('eigen')).map(key=>{
   const value=r=>key==='choice'?getChoice(s,r)?.label||'':key==='own'&&r.choice!=='eigen'?'Niet van toepassing':r[key]||'';
   const before=value(p.firstRound),after=value(p.secondRound);
   return {key,label:names[key],before,after,changed:normalize(before)!==normalize(after)};
 });
}
export function finishComparison(p,s){
 const rows=comparisons(s,p);
 if(p.status!=='compare'||!rows.length||rows.some(r=>r.changed&&!p.explanations?.[r.key]?.trim())||!p.explanations?.final?.trim())return false;
 p.status='completed';p.completedAt=timestamp();return true;
}
export function tally(s,v){
 if(!v||typeof v!=='object')return null;
 const counts={};
 for(const c of choices(s)){const n=v[c.id];if(!Number.isInteger(n)||n<0||n>999)return null;counts[c.id]=n;}
 const total=Object.values(counts).reduce((a,b)=>a+b,0);if(!total)return null;
 const highest=Math.max(...Object.values(counts));
 return {counts,total,winners:choices(s).filter(c=>counts[c.id]===highest).map(c=>c.id)};
}
export function formatVoteCode(s,counts){
 const result=tally(s,counts);return result?'AA:'+s.id+':'+choices(s).map(c=>result.counts[c.id]).join(','):'';
}
export function parseVoteCode(s,code){
 const v=String(code??'').trim();if(!v)return null;
 const m=v.match(/^AA:([a-z0-9-]+):([0-9]{1,3}(?:,[0-9]{1,3})*)$/i);
 if(!m||m[1].toLowerCase()!==s.id)return false;
 const numbers=m[2].split(',').map(Number),options=choices(s);
 if(numbers.length!==options.length)return false;
 return tally(s,Object.fromEntries(options.map((c,i)=>[c.id,numbers[i]])))||false;
}
export function voteText(s,v){
 if(!v)return 'Geen klassikale stemtelling ingevoerd.';
 const result=tally(s,v.counts);if(!result)return 'Geen klassikale stemtelling ingevoerd.';
 return ['Totaal geldige stemmen: '+result.total,...choices(s).map((c,i)=>String.fromCharCode(65+i)+'. '+c.label+': '+result.counts[c.id]+' ('+(100*result.counts[c.id]/result.total).toFixed(1).replace('.',',')+'%)'),(result.winners.length>1?'Gedeelde hoogste uitslag: ':'Meeste stemmen: ')+result.winners.map(id=>getChoice(s,{choice:id}).label).join(' / ')].join('\n');
}
const dateNL=v=>v?new Date(v).toLocaleString('nl-NL'):'Niet geregistreerd';
export function portfolioText(s,p,locatie,news){
 if(!isDone(p))return '';
 const list=r=>s.bronnen.filter(b=>r.sources.includes(b.id)).map(b=>'• '+b.titel+' ('+b.type+')');
 return ['BURGERSCHAAP — TERAASTAD',s.titel,'Locatie: '+locatie.naam,...(s.dimensie?['Burgerschapsdimensie: '+s.dimensie]:[]),...(s.toekomstThema?['Aansluitend thema (voorgenomen nieuwe eisen): '+s.toekomstThema]:[]),'Afgerond: '+dateNL(p.completedAt),'','LEERDOELEN',...s.leerdoelen.map(x=>'• '+x),'','NIEUWS','Journaal: '+(news?.listened?.[s.id]?'Afgespeeld':'Niet geregistreerd'),'TerAAkrant: '+(news?.opened?.[s.id]?'Artikel geopend':'Niet geregistreerd'),'','RONDE 1 — VOOR DE LES','Ingeleverd: '+dateNL(p.firstRound.completedAt),'Geraadpleegde bronnen:',...list(p.firstRound),'','KLASSIKALE LES, DEBAT EN REFERENDUM','Deelname bevestigd door student: '+dateNL(p.classroom?.at),voteText(s,p.classroom?.result),'','RONDE 2 — NA DE LES','Ingeleverd: '+dateNL(p.secondRound.completedAt),'Geraadpleegde bronnen:',...list(p.secondRound),'','VERGELIJKING VAN BEIDE INVULLINGEN',...comparisons(s,p).flatMap(r=>['',r.label,'Voor: '+r.before,'Na: '+r.after,'Verschil: '+(r.changed?'Gewijzigd':'Ongewijzigd'),...(r.changed?['Mijn verklaring: '+p.explanations[r.key]]:[])]),'','MIJN EINDREFLECTIE',p.explanations.final,'','Fictieve onderwijssimulatie. Niet de mening, maar argumentatie, luisteren en reflectie staan centraal.'].join('\n');
}
