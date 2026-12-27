// Read-only views of already released, completed work. No new storage keys.
import {sequence,releaseStatus,cleared} from './release.js?v=0.8.1';
import {choices,getChoice,isDone,comparisons,tally,voteText} from './scenario.js?v=0.8.1';
export const dimensions=['Politiek-juridisch','Economisch','Sociaal-maatschappelijk','Vitaal burgerschap'];
export function cityProgress(state,scenarios){
 const view=releaseStatus(state),byId=new Map(scenarios.map(s=>[s.id,s])),allowed=new Set(view.availableIds);
 const rows=sequence.map(([id],i)=>({id,number:i+1,period:Math.floor(i/4)+1,s:byId.get(id),record:state.scenarios[id],available:allowed.has(id)}));
 const completed=rows.filter(r=>r.s&&r.available&&cleared(state,r.id));
 const counted=new Set(completed.map(r=>r.id));
 const groups=dimensions.map(name=>({name,total:rows.filter(r=>r.s?.dimensie===name).length,count:completed.filter(r=>r.s.dimensie===name).length}));
 const periods=Array.from({length:8},(_,i)=>({number:i+1,count:completed.filter(r=>r.period===i+1).length,total:rows.filter(r=>r.period===i+1).length}));
 return {rows,completed,groups,periods,count:completed.length,total:rows.length,finished:completed.length===rows.length,activeId:view.activeId,waiting:view.waiting,hasHiddenCompleted:rows.some(r=>r.s&&!counted.has(r.id)&&cleared(state,r.id))};
}
// All claims are hypothetical; a classroom poll is not a real municipal decision.
export function cityReport(s,p){
 if(!isDone(p))return null;
 const own=getChoice(s,p.secondRound),before=getChoice(s,p.firstRound);if(!own||!before)return null;
 const vote=tally(s,p.classroom?.result?.counts),winners=vote?choices(s).filter(c=>vote.winners.includes(c.id)):[];
 const winnerLine=vote?(winners.length>1?'De klas gaf evenveel stemmen aan de volgende voorstellen met de meeste stemmen: ':'In het klasreferendum kreeg dit voorstel de meeste stemmen: ')+winners.map(c=>c.label).join(' / ')+'.':'Er is geen klasuitslag ingevuld. We trekken daarom geen conclusie over een gezamenlijk voorstel.';
 const collective=winners.map(c=>({label:c.label,own:c.id==='eigen',effects:c.id==='eigen'?['Deze categorie verzamelt verschillende eigen voorstellen. Zonder één gezamenlijk voorstel zijn gevolgen niet te voorspellen.']:c.gevolgen}));
 const choiceChanged=p.firstRound.choice!==p.secondRound.choice;
 const change=choiceChanged?'Jouw keuze veranderde van '+before.label+' naar '+own.label+'.':'Jouw keuze bleef '+own.label+'.';
 const personalEffects=own.id==='eigen'?['Je koos een eigen oplossing. De gevolgen hangen af van jouw voorstel en de voorwaarden die je hebt beschreven.']:own.gevolgen;
 return {title:'Vervolg: '+s.titel,winnerLine,collective,personalLabel:own.label,personalEffects,change,changedAnswers:comparisons(s,p).filter(r=>r.changed).length,closing:own.feedback,voteDetail:voteText(s,vote),next:own.gevolgen?.at(-1)||'Welke informatie is nog nodig?',fiction:'Dit is een fictieve reportage: mogelijke gevolgen in de simulatie, geen uitgevoerde besluiten.'};
}
export function previousAtLocation(progress,locationId,beforeId=null){
 const limit=beforeId?progress.rows.find(r=>r.id===beforeId)?.number??0:Infinity;
 return progress.completed.filter(r=>r.s.locatieId===locationId&&r.number<limit).at(-1)||null;
}
export function cityUpdates(progress){return progress.completed.map(r=>({...r,report:cityReport(r.s,r.record)})).filter(r=>r.report).reverse()}
