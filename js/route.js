// The six student-facing phases, derived from existing progress (no new storage schema).
import {cleared,canOpen} from './release.js?v=0.8.0';
export const phases=[
 {title:'Nieuws',description:'Bekijk het journaal of lees de krant.'},
 {title:'Eerste invulling',description:'Onderzoek, kies en onderbouw.'},
 {title:'Klassikale les',description:'PowerPoint, debat en referendum.'},
 {title:'Tweede invulling',description:'Beantwoord dezelfde vragen opnieuw.'},
 {title:'Vergelijken',description:'Verklaar verschillen en reflecteer.'},
 {title:'Portfolio',description:'Download je PDF en lever die in.'}
];
export function routePhase(state,id){
 if(!canOpen(state,id))return 0;
 if(cleared(state,id))return 7;
 return ({started:2,class:3,second:4,compare:5,completed:6})[state.scenarios[id]?.status]||1;
}
export function resumeRoute(state,id,{fromNews=false}={}){
 const step=routePhase(state,id),q='?id='+encodeURIComponent(id);
 if(!step)return null;
 if(step===1&&!fromNews)return {step,href:'journaal.html'+q,label:'Bekijk het nieuws'};
 if(step===1)return {step:2,href:'scenario.html'+q,label:'Start eerste invulling'};
 const labels={2:'Verder met eerste invulling',3:'Naar les, debat en referendum',4:'Verder met tweede invulling',5:'Vergelijk je antwoorden',6:'Download je portfolio (PDF)',7:'Bekijk je portfolio'};
 return {step,href:(step>=6?'portfolio.html':'scenario.html')+q,label:labels[step]};
}
export function routeList(step,{compact=false}={}){
 return '<ol class="dilemma-route '+(compact?'route-compact':'')+'" aria-label="De zes stappen van het dilemma">'+phases.map((p,i)=>{const n=i+1,done=n<step,active=n===step;return '<li class="'+(done?'route-done':active?'route-current':'route-future')+'"'+(active?' aria-current="step"':'')+'><span class="route-number" aria-hidden="true">'+(done?'✓':n)+'</span><span class="route-label"><b>'+p.title+'</b>'+(!compact?'<small>'+p.description+'</small>':'')+'<span class="sr-only">'+(done?' — voltooid':active?' — huidige stap':' — nog te doen')+'</span></span></li>'}).join('')+'</ol>';
}
