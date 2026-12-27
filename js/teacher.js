import {choices,tally,formatVoteCode} from './scenario.js?v=0.5.0';
export function renderTeacher({main,scenarios,esc,show}){
 const params=new URLSearchParams(location.search);
 let s=scenarios.find(x=>x.id===params.get('id'))||scenarios[0];
 let drafts={};
 try{const saved=JSON.parse(sessionStorage.getItem('burgerschAAp.teacher.v1')||'{}');for(const item of scenarios){const v=saved[item.id];if(v&&choices(item).every(c=>Number.isInteger(v[c.id])&&v[c.id]>=0&&v[c.id]<=999))drafts[item.id]=Object.fromEntries(choices(item).map(c=>[c.id,v[c.id]]))}}catch{}
 const save=()=>{try{sessionStorage.setItem('burgerschAAp.teacher.v1',JSON.stringify(drafts))}catch{}};
 const lessons={
 'buurthuis-01': ['Toegang voor iedereen','Voor: structurele toegankelijkheid. Tegen: kosten en uitvoerbaarheid.','HendicAAp, kAArel, vrijwilligers en bezoekers'],
 'plein-01':['Groen of bereikbaarheid?','Voor: meer groen en ontmoeting. Tegen: minder parkeren dichtbij.','Bewoners, ondernemers, bezoekers en gemeente'],
 'bericht-01':['Snel melden of extra controleren?','Voor: direct gecontroleerde informatie. Tegen: eerst extra bevestiging.','Nieuwsredactie, zorgcentrum, bezorgde inwoners en mediagebruikers']
 };
 function draw(){
  const data=drafts[s.id]||Object.fromEntries(choices(s).map(c=>[c.id,0]));drafts[s.id]=data;
  const [title,prompt,roles]=s.docent?[s.titel,'Voor: '+s.docent.voor+' Tegen: '+s.docent.tegen,s.docent.rollen]:lessons[s.id]||[s.titel,'Verdedig verschillende voorstellen.','Inwoners en betrokkenen'];
  main.innerHTML='<div class="page-heading"><div><h1>Docent — klassikale les</h1><p>'+esc(s.dimensie||'Burgerschap')+' · verdieping, debat en referendum</p></div><select id="teacher-select" aria-label="Kies dilemma">'+[...new Set(scenarios.map(x=>x.dimensie||'Burgerschap'))].map(dim=>'<optgroup label="'+esc(dim)+'">'+scenarios.filter(x=>(x.dimensie||'Burgerschap')===dim).map(x=>'<option value="'+esc(x.id)+'" '+(x.id===s.id?'selected':'')+'>'+esc(x.titel)+'</option>').join('')+'</optgroup>').join('')+'</select></div><div class="teacher-layout"><section class="panel teacher-plan"><h2>'+esc(title)+'</h2><a class="button primary" href="powerpoints/'+s.id+'.pptx" download>↓ PowerPoint downloaden</a><p class="small"><b>1. Verdieping (5–10 min)</b><br>Bespreek wat vaststaat, wat onzeker is en wie geraakt wordt.</p><p class="small"><b>2. Debat (15 min)</b><br>'+(s.docent?'<strong>'+esc(s.docent.stelling)+'</strong><br>':'')+esc(prompt)+'</p><p class="small"><b>Rollen:</b> '+esc(roles)+'. Eén gespreksleider; laat iedereen uitspreken.</p><p class="small"><b>3. Referendum (5 min)</b><br>Eén anonieme stem per student. Tel de stemmen en bespreek ook de minderheid. Geef de uitslagcode door.</p></section><section class="panel tally-panel"><div class="cluster"><h2>Referendum</h2><span id="vote-total" class="status-pill">0 stemmen</span></div><div class="tally-rows">'+choices(s).map((c,i)=>'<label class="tally-row"><span><strong>'+String.fromCharCode(65+i)+'.</strong> '+esc(c.label)+'</span><input type="number" min="0" max="999" step="1" value="'+data[c.id]+'" data-vote="'+esc(c.id)+'" aria-label="Stemmen optie '+String.fromCharCode(65+i)+'"><span class="tally-track"><span data-bar="'+esc(c.id)+'"></span></span><small data-pct="'+esc(c.id)+'">0%</small></label>').join('')+'</div><p class="small" id="vote-result" aria-live="polite">Voer de klassikale telling in.</p><div class="vote-code"><input id="result-code" readonly placeholder="Uitslagcode" aria-label="Uitslagcode voor leerlingen"><button class="button outline" id="copy-code" disabled>Kopiëren</button><button class="button outline" id="reset-vote">Wis telling</button></div><p class="small muted">De code bevat alleen aantallen. Geen online stemming of persoonsgegevens.</p></section></div>';
  document.querySelector('#teacher-select').onchange=e=>{s=scenarios.find(x=>x.id===e.target.value);draw()};
  const update=()=>{
    const result=tally(s,data);
    document.querySelector('#vote-total').textContent=(result?.total||0)+' stemmen';
    for(const c of choices(s)){const pct=result?100*data[c.id]/result.total:0;document.querySelector('[data-bar="'+c.id+'"]').style.width=pct+'%';document.querySelector('[data-pct="'+c.id+'"]').textContent=pct.toFixed(1).replace('.',',')+'%'}
    document.querySelector('#vote-result').textContent=result?(result.winners.length>1?'Gedeelde hoogste uitslag: ':'Meeste stemmen: ')+result.winners.map(id=>String.fromCharCode(65+choices(s).findIndex(c=>c.id===id))).join(' en ')+'. Bespreek de minderheidsstandpunten.':'Voer geldige gehele aantallen in.';
    document.querySelector('#result-code').value=formatVoteCode(s,data);
    document.querySelector('#copy-code').disabled=!result;
  };
  document.querySelectorAll('[data-vote]').forEach(el=>el.oninput=()=>{data[el.dataset.vote]=el.value===''?0:Number(el.value);save();update()});
  document.querySelector('#reset-vote').onclick=()=>{drafts[s.id]=Object.fromEntries(choices(s).map(c=>[c.id,0]));save();draw()};
  document.querySelector('#copy-code').onclick=async()=>{const field=document.querySelector('#result-code');try{await navigator.clipboard.writeText(field.value);show('Uitslagcode gekopieerd')}catch{field.focus();field.select();show('Kopieer de geselecteerde code.')}};
  update();
 }
 draw();
}
