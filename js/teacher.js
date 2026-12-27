import {choices,tally,formatVoteCode} from './scenario.js?v=0.8.2';
import {sequence,releaseCount,formatReleaseCode,readTeacherRelease,saveTeacherRelease} from './release.js?v=0.8.2';
import {resetTestData,TEACHER_DRAFT_KEY} from './storage.js?v=0.8.2';
export function renderTeacher({main,scenarios,esc,show,modal,previewInterview}){
 let released=readTeacherRelease(),selected= released;
 const copy=async(id,message)=>{
  const field=document.querySelector(id);
  try{await navigator.clipboard.writeText(field.value);show(message);document.querySelector('#release-feedback').textContent=message}
  catch{field.focus();field.select();document.querySelector('#release-feedback').textContent='Kopieer de geselecteerde tekst.'}
 };
 function drawRelease(){
  const title=id=>scenarios.find(item=>item.id===id)?.titel||id;
  const next=sequence[released],code=formatReleaseCode(selected);
  const url=new URL('index.html',location.href);url.searchParams.set('vrijgave',code);
  main.innerHTML='<div class="page-heading teacher-release-heading"><div><h1>Docent — nieuws vrijgeven</h1><p>Geef de volgende editie pas vrij wanneer de klas eraan toe is.</p></div><div class="actions"><a class="button outline" href="handleiding.html">Handleiding</a><button class="button outline" id="teacher-lesson">← Les & referendum</button><button class="button outline" id="teacher-test-release">Test reportages</button></div></div><div class="release-desk"><section class="panel release-sequence"><div class="cluster"><h2>Vrijgaven & codes</h2><span class="status-pill">'+released+' / '+releaseCount+' vrijgegeven</span></div><ol class="release-list">'+sequence.map(([id],i)=>'<li class="'+(i<released?'released':i===released?'next-release':'future-release')+'"><span class="release-number">'+String(i+1).padStart(2,'0')+'</span><div><strong>'+esc(title(id))+'</strong><small>'+esc(scenarios.find(s=>s.id===id)?.dimensie||'Burgerschap')+' · Periode '+(Math.floor(i/4)+1)+'</small></div>'+(i<released?'<button class="release-code-select" id="release-select-'+(i+1)+'" aria-pressed="'+(selected===i+1)+'" aria-label="Deelcode editie '+(i+1)+'"><small>✓ Vrijgegeven</small><code>'+esc(formatReleaseCode(i+1))+'</code></button>':'<span class="release-state">'+(i===released?'Volgende':'Wacht')+'</span>')+'</li>').join('')+'</ol></section><section class="panel release-share"><span class="eyebrow">TerAA JournAAl & TerAAkrant</span><h2>'+esc(next?'Volgend dilemma vrijgeven':'Alle dilemma’s vrijgegeven')+'</h2>'+(next?'<p class="release-next-title">'+esc(title(next[0]))+'</p><button class="button primary" id="release-next">Geef editie '+(released+1)+' vrij →</button>':'<p class="small">Alle dilemma’s zijn beschikbaar gesteld via de codes.</p>')+'<div class="release-divider"></div><h3>Deel editie '+selected+' met de klas</h3><div class="release-field"><input readonly id="teacher-release-code" aria-label="Vrijgavecode" value="'+esc(code)+'"><button class="button outline" id="copy-release-code">Kopieer code</button></div><div class="release-field"><input readonly id="teacher-release-link" aria-label="Vrijgavelink" value="'+esc(url.href)+'"><button class="button outline" id="copy-release-link">Kopieer link</button></div><p class="small" id="release-feedback" role="status">Kies links een vrijgegeven editie om de code of link opnieuw te delen.</p><div class="actions"><button class="button outline" id="reset-release">Nieuwe klas</button><button class="button outline test-reset" id="reset-test">Testreset: alles wissen</button></div></section></div>';
  document.querySelector('#teacher-lesson').onclick=draw;
  document.querySelector('#teacher-test-release').onclick=()=>{draw();previewInterview?.(s.id)};
  for(let n=1;n<=released;n++)document.querySelector('#release-select-'+n).onclick=()=>{selected=n;drawRelease();document.querySelector('#release-select-'+n).focus()};
  document.querySelector('#release-next')?.addEventListener('click',()=>{
   // Keep sequence strictly one step per explicit teacher action.
   if(released>=releaseCount)return;
   const n=released+1;
   if(!saveTeacherRelease(n)){document.querySelector('#release-feedback').textContent='Vrijgave kan niet worden opgeslagen in deze browser.';return}
   released=n;selected=n;drawRelease();
   document.querySelector('#release-feedback').textContent='Editie '+n+' vrijgegeven. Deel de nieuwe code of link met de klas.';
   show('Editie '+n+' vrijgegeven. Deel de code of link.');
  });
  document.querySelector('#copy-release-code').onclick=()=>copy('#teacher-release-code','Vrijgavecode gekopieerd.');
  document.querySelector('#copy-release-link').onclick=()=>copy('#teacher-release-link','Vrijgavelink gekopieerd.');
  document.querySelector('#reset-test').onclick=()=>modal('Alle testgegevens wissen?','<p>Hiermee wis je in deze browser alle leerlingantwoorden, bezochte locaties, nieuws, vrijgavecodes, docentvrijgaven en referendumtellingen. Dit is niet terug te draaien. Maak zo nodig eerst een JSON-back-up via Portfolio.</p><p>Andere apparaten, leerlingen en eerder opgeslagen PDF-bestanden veranderen niet.</p><div class="actions"><button class="button outline" id="cancel-test-reset">Annuleren</button><button class="button danger" id="confirm-test-reset">Alles wissen en opnieuw starten</button></div>',()=>{
    document.querySelector('#cancel-test-reset').onclick=()=>document.querySelector('#dialog').close();
    document.querySelector('#confirm-test-reset').onclick=()=>{if(resetTestData()){location.assign('index.html')}else{show('Testreset niet volledig gelukt. Controleer of lokale opslag beschikbaar is.');document.querySelector('#confirm-test-reset').textContent='Opnieuw proberen'}};
  });
  document.querySelector('#reset-release').onclick=()=>modal('Nieuwe klas starten?','<p>De docentvolgorde gaat op dit apparaat terug naar editie 1. De voortgang van leerlingen blijft behouden. Eerder gedeelde codes kunnen niet worden ingetrokken.</p><div class="actions"><button class="button outline" id="cancel-release">Annuleren</button><button class="button primary" id="confirm-release">Terug naar editie 1</button></div>',()=>{
    document.querySelector('#cancel-release').onclick=()=>document.querySelector('#dialog').close();
    document.querySelector('#confirm-release').onclick=()=>{if(!saveTeacherRelease(1)){show('Opslaan lukt niet.');return}released=1;selected=1;document.querySelector('#dialog').close();drawRelease()};
  });
 }

 const params=new URLSearchParams(location.search);
 let s=scenarios.find(x=>x.id===params.get('id'))||scenarios[0];
 let drafts={};
 try{const saved=JSON.parse(sessionStorage.getItem(TEACHER_DRAFT_KEY)||'{}');for(const item of scenarios){const v=saved[item.id];if(v&&choices(item).every(c=>Number.isInteger(v[c.id])&&v[c.id]>=0&&v[c.id]<=999))drafts[item.id]=Object.fromEntries(choices(item).map(c=>[c.id,v[c.id]]))}}catch{}
 const save=()=>{try{sessionStorage.setItem(TEACHER_DRAFT_KEY,JSON.stringify(drafts))}catch{}};
 const lessons={
 'buurthuis-01': ['Toegang voor iedereen','Voor: structurele toegankelijkheid. Tegen: kosten en uitvoerbaarheid.','HendicAAp, kAArel, vrijwilligers en bezoekers'],
 'plein-01':['Groen of bereikbaarheid?','Voor: meer groen en ontmoeting. Tegen: minder parkeren dichtbij.','Bewoners, ondernemers, bezoekers en gemeente'],
 'bericht-01':['Snel melden of extra controleren?','Voor: direct gecontroleerde informatie. Tegen: eerst extra bevestiging.','Nieuwsredactie, zorgcentrum, bezorgde inwoners en mediagebruikers']
 };
 function draw(){
  const data=drafts[s.id]||Object.fromEntries(choices(s).map(c=>[c.id,0]));drafts[s.id]=data;
  const [title,prompt,roles]=s.docent?[s.titel,'Voor: '+s.docent.voor+' Tegen: '+s.docent.tegen,s.docent.rollen]:lessons[s.id]||[s.titel,'Verdedig verschillende voorstellen.','Inwoners en betrokkenen'];
  main.innerHTML='<div class="page-heading"><div><h1>Docent — klassikale les</h1><p>'+esc(s.dimensie||'Burgerschap')+' · verdieping, debat en referendum</p></div><div class="teacher-controls"><select id="teacher-select" aria-label="Kies dilemma">'+Array.from({length:8},(_,period)=>'<optgroup label="Periode '+(period+1)+'">'+sequence.slice(period*4,period*4+4).map(([id],j)=>{const x=scenarios.find(item=>item.id===id);return '<option value="'+esc(x.id)+'" '+(x.id===s.id?'selected':'')+'>'+String(period*4+j+1).padStart(2,'0')+' · '+esc(x.titel)+' · '+esc(x.dimensie)+'</option>'}).join('')+'</optgroup>').join('')+'</select><button class="button outline" id="teacher-release">Nieuws vrijgeven</button><a class="button outline" href="handleiding.html">Handleiding</a></div></div><div class="teacher-layout"><section class="panel teacher-plan"><h2>'+esc(title)+'</h2><a class="button primary" href="powerpoints/'+s.id+'.pptx" download>↓ PowerPoint downloaden</a><div class="teacher-test-box"><button class="button outline" id="teacher-test-interview">🎙 Test reportage</button><small>Bekijk dit interview direct, zonder vrijgave of leerlingantwoorden.</small></div><p class="small"><b>1. Verdieping (5–10 min)</b><br>Bespreek wat vaststaat, wat onzeker is en wie geraakt wordt.</p><p class="small"><b>2. Debat (15 min)</b><br>'+(s.docent?'<strong>'+esc(s.docent.stelling)+'</strong><br>':'')+esc(prompt)+'</p><p class="small"><b>Rollen:</b> '+esc(roles)+'. Eén gespreksleider; laat iedereen uitspreken.</p><p class="small"><b>3. Referendum (5 min)</b><br>Eén anonieme stem per student. Tel de stemmen en bespreek ook de minderheid. Geef de uitslagcode door.</p></section><section class="panel tally-panel"><div class="cluster"><h2>Referendum</h2><span id="vote-total" class="status-pill">0 stemmen</span></div><div class="tally-rows">'+choices(s).map((c,i)=>'<label class="tally-row"><span><strong>'+String.fromCharCode(65+i)+'.</strong> '+esc(c.label)+'</span><input type="number" min="0" max="999" step="1" value="'+data[c.id]+'" data-vote="'+esc(c.id)+'" aria-label="Stemmen optie '+String.fromCharCode(65+i)+'"><span class="tally-track"><span data-bar="'+esc(c.id)+'"></span></span><small data-pct="'+esc(c.id)+'">0%</small></label>').join('')+'</div><p class="small" id="vote-result" aria-live="polite">Voer de klassikale telling in.</p><div class="vote-code"><input id="result-code" readonly placeholder="Uitslagcode" aria-label="Uitslagcode voor leerlingen"><button class="button outline" id="copy-code" disabled>Kopiëren</button><button class="button outline" id="reset-vote">Wis telling</button></div><p class="small muted">De code bevat alleen aantallen. Geen online stemming of persoonsgegevens.</p></section></div>';
  document.querySelector('#teacher-release').onclick=drawRelease;
  document.querySelector('#teacher-select').onchange=e=>{s=scenarios.find(x=>x.id===e.target.value);draw()};
  document.querySelector('#teacher-test-interview').onclick=()=>previewInterview?.(s.id);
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
 if(params.get('test')==='reportage')previewInterview?.(s.id);
}
