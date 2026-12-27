import * as Storage from './storage.js?v=0.6.1';
import { renderJournaal, renderKrant, articleFor } from './news.js?v=0.6.1';
import {freshProgress,getChoice,statusLabel,complete,portfolioText,startSecond,comparisons,finishComparison,parseVoteCode,isDone} from './scenario.js?v=0.6.1';
import {renderTeacher} from './teacher.js?v=0.6.1';
import {installTeacherShortcut} from './teacher-access.js?v=0.6.1';
import {createPortfolioPdf} from './pdf.js?v=0.6.1';
import {releaseStatus,canOpen,applyReleaseCode,unreadIds,markRead,pendingAnnouncement,markAnnounced,publishedNews,noteDownload,releaseCount,cleared,sequence} from './release.js?v=0.6.1';
const $=s=>document.querySelector(s);
const main=$('#main'),dialog=$('#dialog'),page=document.body.dataset.page;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const show=(message)=>{$('#live').textContent=message};
let robots=[],locaties=[],scenarios=[],news,state,selectedLocation=null,selectedReport=null,textMode=false;
let currentScenario=null,p=null;
const robot=id=>robots.find(r=>r.id===id);
const scenario=id=>scenarios.find(s=>s.id===id);
const date=()=>new Date().toISOString();
const img=(r,cls='')=>r?'<img class="'+cls+'" src="'+esc(r.afbeelding)+'" alt="'+esc(r.naam)+'">':'';
const status=(s)=>state.scenarios[s.id]?.status;
const tag=(label,cls='')=>'<span class="status-pill '+cls+'">'+esc(label)+'</span>';
function persist(options){if(!Storage.save(state,options)){if(!$('.storage-warning'))document.body.insertAdjacentHTML('beforeend','<div class="storage-warning" role="status">Lokaal opslaan is niet beschikbaar. Exporteer je werk vóór je vertrekt.</div>');return false}return true}
const releaseView=()=>releaseStatus(state);
const publicNews=()=>publishedNews(news,state);
function updateBell(){
 const bell=$('#news-alert');if(!bell)return;
 const count=unreadIds(state).length;
 bell.querySelector('.news-badge').textContent=count||'';
 bell.classList.toggle('has-news',count>0);bell.setAttribute('aria-label',count?'Nieuwsmeldingen: '+count+' ongelezen':'Nieuwsmeldingen en vrijgavecode');
}
function markNewsRead(id){if(markRead(state,id)){persist();updateBell()}}
function showAnnouncement(){
 if(page==='docent')return;
 const id=pendingAnnouncement(state);if(!id)return;
 const item=articleFor(news,id);if(!item)return;
 markAnnounced(state,id);persist();
 document.querySelector('.news-toast')?.remove();
 const toast=document.createElement('aside');toast.className='news-toast';toast.setAttribute('role','status');
 toast.innerHTML='<div class="toast-copy"><b>Nieuw bericht uit TerAAstad!</b><span>'+esc(item.titel)+'</span><a id="toast-news" href="journaal.html?id='+encodeURIComponent(id)+'">Bekijk het nieuws →</a></div><button type="button" class="toast-close" aria-label="Melding sluiten">×</button>';
 document.body.append(toast);
 toast.querySelector('.toast-close').onclick=()=>toast.remove();
 toast.querySelector('#toast-news').onclick=()=>markNewsRead(id);
 setTimeout(()=>toast.remove(),12000);return true;
}
function codeAcceptedMessage(){return 'Vrijgave ontvangen t/m editie '+state.release.through+'. '+releaseMessage()}
function releaseMessage(){
 const v=releaseView();
 if(v.finished)return 'Je hebt alle '+releaseCount+' dilemma’s afgerond.';
 if(v.activeId){
   const rec=state.scenarios[v.activeId];
   return isDone(rec)?'Download eerst je PDF-bewijsstuk. Daarna kun je verder als het volgende bericht is vrijgegeven.':'Rond je huidige dilemma af, inclusief de PDF voor je portfolio.';
 }
 return 'Je vorige dilemma’s zijn afgerond. Wacht tot je docent het volgende bericht vrijgeeft.';
}
function openNotifications(message=''){
 const v=releaseView(), unread=unreadIds(state);
 const item=v.activeId&&articleFor(news,v.activeId);
 modal('Nieuwscentrum','<div class="release-modal-status"><span class="eyebrow">'+(v.finished?'Alle dilemma’s afgerond':v.activeId?'Dilemma '+v.position+' van '+releaseCount:'Nieuw bericht in afwachting')+'</span><p>'+esc(releaseMessage())+'</p></div>'+
 (item?'<div class="notification-item"><strong>'+esc(item.titel)+'</strong><span class="small">'+(unread.includes(item.id)?'Nieuw · nog niet gelezen':'Huidig bericht')+'</span><div class="actions"><a id="open-current-news" class="button primary" href="journaal.html?id='+encodeURIComponent(item.id)+'">Bekijk journaal</a><a class="button outline" href="'+(isDone(state.scenarios[item.id])?'portfolio.html?id=':'scenario.html?id=')+encodeURIComponent(item.id)+'">'+(isDone(state.scenarios[item.id])?'Download PDF':'Naar dilemma')+'</a></div></div>':'')+
 '<form id="release-code-form" class="release-code-form"><label class="field">Vrijgavecode van je docent<input id="release-code" autocomplete="off" spellcheck="false" maxlength="40" placeholder="AA-NIEUWS-…"></label><button class="button primary" type="submit">Code invoeren</button><p class="small muted" id="release-code-message" role="status">'+esc(message||'Je docent geeft ieder volgend dilemma vrij. Een code is niet hetzelfde als de referendumcode.')+'</p></form><a class="small" href="krant.html">Bekijk het nieuwsarchief →</a>',()=>{
   $('#open-current-news')?.addEventListener('click',()=>markNewsRead(item.id));
   $('#release-code-form').onsubmit=e=>{
     e.preventDefault();const result=applyReleaseCode(state,$('#release-code').value);
     if(!result.ok){$('#release-code-message').textContent='Ongeldige vrijgavecode. Controleer de code van je docent.';return}
     if(!persist()){$('#release-code-message').textContent='De code is ontvangen, maar lokaal opslaan lukt niet. Maak een back-up en probeer het opnieuw.';return}
     updateBell();dialog.close();
     if(result.changed){location.assign('index.html?code-ok=1')}else openNotifications('Deze vrijgave is al ontvangen. '+releaseMessage());
   };
 });
}
function nav(){
  $('#top').innerHTML='<a class="brand" href="index.html" aria-label="BurgerschAAp, startpagina"><img class="brand-logo" src="assets/logo/ter-aa-logo.png" alt="Ter AA"><span><b>Burgersch<span>AA</span>p</b><small>TerAAstad</small></span></a><nav aria-label="Hoofdnavigatie"><a href="index.html" '+(page==='intro'?'aria-current="page"':'')+'>Welkom</a><a href="journaal.html" '+(page==='journaal'?'aria-current="page"':'')+'>JournAAl</a><a href="krant.html" '+(page==='krant'?'aria-current="page"':'')+'>TerAAkrant</a><a href="stad.html" '+(page==='stad'||page==='scenario'?'aria-current="page"':'')+'>Stadskaart</a><a href="portfolio.html" '+(page==='portfolio'?'aria-current="page"':'')+'>Portfolio</a><button type="button" id="help">Hulp</button>'+ (page==='docent'?'':'<button type="button" id="news-alert" class="news-alert" aria-label="Nieuwsmeldingen"><span class="bell-symbol" aria-hidden="true">🔔</span><span class="news-badge"></span></button>')+'</nav>';
  $('#help').onclick=help;
  $('#news-alert')?.addEventListener('click',()=>openNotifications());updateBell();
}
function modal(title,body,init){
  if(dialog.open)dialog.close();
  dialog.innerHTML='<button class="dialog-close" type="button" aria-label="Venster sluiten" autofocus>×</button><h2 id="dialog-title">'+esc(title)+'</h2><div class="dialog-body">'+body+'</div>';
  dialog.querySelector('.dialog-close').onclick=()=>dialog.close();
  dialog.showModal();
  init?.();
}
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
function help(){modal('Hulp van klAAs',img(robot('klaas'))+'<p>Je bent een inwoner van TerAAstad. Bekijk het JournAAl of lees De TerAAkrant. Je ontvangt één nieuw dilemma tegelijk. Na afronding en het downloaden van je PDF voer je de vrijgavecode van je docent in (via de bel bovenin). Bezoek de betrokken wijk en onderzoek het dilemma. Vul de vragen vóór de les in, bespreek het dilemma en stem in de klas. Vul daarna dezelfde vragen opnieuw in, verklaar verschillen en download je PDF.</p><p><strong>Belang:</strong> iets dat voor iemand belangrijk is.<br><strong>Bron:</strong> informatie waarop je je baseert.<br><strong>Reflectie:</strong> nadenken over wat je deed en wat je anders zou doen.</p><p class="small muted">Je voortgang blijft op dit apparaat. Vul geen echte namen, diagnoses of andere persoonlijke gegevens in.</p>')}
function renderIntro(){
  const visited=Object.keys(state.visited).length,v=releaseView();
  const active=v.activeId&&articleFor(news,v.activeId);
  main.innerHTML='<div class="intro"><section class="hero-portrait">'+img(robot('klaas'))+'<div class="portrait-label"><b>klAAs</b><small>Jouw stadsgids</small></div></section><section class="intro-copy"><span class="eyebrow">Een stad vol keuzes</span><h1>Welkom in<br>TerAAstad!</h1><p class="lead">Ik ben klAAs. In onze stad gebeurt van alles. JournalistAA brengt het nieuws; in De TerAAkrant lees je de achtergronden. Welke keuzes zou jij als inwoner maken?</p><div class="steps"><div class="step-tile"><span class="step-num">1</span><b>Volg het nieuws</b><small>Kijk of lees.</small></div><div class="step-tile"><span class="step-num">2</span><b>Vóór de les</b><small>Onderzoek en kies.</small></div><div class="step-tile"><span class="step-num">3</span><b>Na de les</b><small>Vergelijk en bewaar.</small></div></div><div class="actions"><a class="button primary" href="journaal.html">'+(visited?'Verder als inwoner':'Start als inwoner')+' →</a><button class="button outline" id="intro-news">'+(v.waiting?'Vrijgavecode invoeren':'Nieuwsmeldingen')+'</button><button class="button outline" id="intro-help">Hoe werkt het?</button></div><p class="intro-release">'+(active?'<b>Huidig nieuws:</b> '+esc(active.titel):esc(releaseMessage()))+'</p><p class="notice">Versie 0.6.1 · Een fictieve samenleving. Geen echte persoonsgegevens nodig.</p></section></div>';
  $('#intro-help').onclick=help;$('#intro-news').onclick=()=>openNotifications();
}
function locationStatus(l){
  if(l.scenarioIds.length){const s=scenario(l.scenarioIds[0]);return canOpen(state,s.id)?status(s)?statusLabel(status(s)):'In het nieuws':'Geen nieuw bericht'}
  return state.visited[l.id]?'Bezocht':'Te bezoeken';
}
function renderCity(focusId){
  const count=Object.keys(state.visited).length;
  if(!selectedLocation){selectedLocation=locaties.find(l=>l.id===new URLSearchParams(location.search).get('locatie'))?.id||'wonen'}
  const selected=locaties.find(l=>l.id===selectedLocation)||locaties[0],r=robot(selected.robotId);
  const story=articleFor(publicNews(),new URLSearchParams(location.search).get('nieuws'));
  const sideStory=story&&story.locaties[0]!==selected.id&&story.locaties.includes(selected.id)?story:null;
  const candidate=scenario(selected.scenarioIds[0]);
  const s=!sideStory&&candidate&&canOpen(state,candidate.id)?candidate:null,article=sideStory||(s&&articleFor(publicNews(),s.id));
  main.innerHTML='<div class="page-heading"><div><h1>De stadskaart</h1><p>Kies een gebouw en ontdek wat er in de wijk speelt.</p></div><div class="cluster">'+tag(count+' / 6 bezocht')+'<button class="button outline" id="map-mode" aria-pressed="'+textMode+'">'+(textMode?'Visuele kaart':'Tekstmenu')+'</button></div></div><div class="city-layout"><section class="citymap '+(textMode?'text-mode':'')+'" aria-label="'+(textMode?'Locaties in tekstmenu':'Interactieve stadskaart van TerAAstad')+'">'+(textMode?'':'<img class="city-image" src="assets/stad/terAAstad.webp" alt="" aria-hidden="true" draggable="false">')+locaties.map(l=>'<button class="map-button" style="left:'+l.positie.x+'%;top:'+l.positie.y+'%" data-loc="'+l.id+'" data-visited="'+Boolean(state.visited[l.id])+'" data-scenario="'+Boolean(l.scenarioIds.some(id=>canOpen(state,id)))+'" aria-pressed="'+(l.id===selected.id)+'" aria-label="'+esc(l.naam+', '+locationStatus(l))+'"><span class="map-pin" aria-hidden="true">'+(state.visited[l.id]?'✓':l.scenarioIds.some(id=>canOpen(state,id))?'!':'•')+'</span><span class="map-caption"><span class="map-label">'+esc(l.naam)+'</span><span class="map-status">'+esc(locationStatus(l))+'</span></span></button>').join('')+'</section><aside class="panel loc-panel" aria-label="Locatie-informatie"><div class="loc-head">'+img(r)+'<section><span class="eyebrow">'+esc(selected.wijk)+'</span><h2>'+esc(selected.naam)+'</h2><small class="muted">'+esc(r.naam)+' · '+esc(r.beroep)+'</small></section></div><p>'+esc(sideStory?'Betrokken bij: '+sideStory.titel:selected.intro)+'</p><p class="question"><strong>'+ (sideStory?'Perspectief:':'Denkvraag:')+'</strong> '+esc(sideStory?sideStory.perspectieven[selected.id]:selected.vraag)+'</p>'+(s?'<div class="scenario-preview"><b>'+esc(s.titel)+'</b><small>'+esc(s.dimensie||s.niveau)+' · '+esc(s.duur)+'</small>'+(article?'<div class="city-news-room"><a class="city-news-link" href="krant.html?id='+encodeURIComponent(s.id)+'">Krant →</a><a class="city-news-link" href="journaal.html?id='+encodeURIComponent(s.id)+'">JournAAl →</a></div>':'')+'</div>':sideStory?'<div class="scenario-preview"><b>Verder onderzoeken</b><div class="city-news-room"><a class="city-news-link" href="krant.html?id='+encodeURIComponent(sideStory.id)+'">Terug naar het artikel →</a></div></div>':'<div>'+tag('Nog geen nieuwsbericht','future')+'</div>')+'<div class="actions">'+(s?'<a class="button primary" id="start-scenario" href="scenario.html?id='+s.id+'">'+(status(s)==='completed'?'Dilemma bekijken':status(s)?'Dilemma voortzetten':'Dilemma starten')+' →</a>':sideStory?'<a class="button primary" href="stad.html?locatie='+encodeURIComponent(sideStory.locaties[0])+'&nieuws='+encodeURIComponent(sideStory.id)+'">Naar hoofdlocatie →</a>':'')+'<button class="button outline" id="visit">'+(state.visited[selected.id]?'Inwoner ontmoeten':'Locatie bezoeken')+'</button></div></aside></div>';
  document.querySelectorAll('.map-button').forEach(b=>b.onclick=()=>{selectedLocation=b.dataset.loc;state.visited[selectedLocation]=date();persist();renderCity(b.dataset.loc);show('Locatie bezocht: '+locaties.find(l=>l.id===selectedLocation).naam)});
  $('#map-mode').onclick=()=>{textMode=!textMode;renderCity('mode')};
  $('#visit').onclick=()=>{state.visited[selected.id]=date();persist();renderCity();modal('Ontmoet '+r.naam,img(r)+'<p><strong>'+esc(r.beroep)+'</strong></p><p>'+esc(r.bio)+'</p><p><strong>Interesses:</strong> '+esc(r.interesses.join(', '))+'</p><p>'+esc(sideStory?sideStory.perspectieven[selected.id]:selected.vraag)+'</p><p class="small muted">'+(sideStory?'Ga naar de hoofdlocatie om het bijbehorende dilemma te onderzoeken.':s?'Je kunt het dilemma bij deze locatie starten.':'Wacht op een nieuw bericht van JournalistAA. Je kunt de wijk wel verkennen.')+'</p>')};
  $('#start-scenario')?.addEventListener('click',()=>{state.visited[selected.id]=date();persist()});
  if(focusId==='mode')$('#map-mode').focus();else if(focusId)document.querySelector('[data-loc="'+focusId+'"]').focus();
}
const steps=['context','sources','choice','outcome','end'];
const nodeOf=(s,type)=>s.nodes.find(n=>n.type===type)?.id;
const titles={context:'De situatie',sources:'Bekijk de bronnen',choice:'Jouw voorstel',outcome:'Wat kan er gebeuren?',end:'Jouw reflectie'};
function startScenario(){
  const id=new URLSearchParams(location.search).get('id')||releaseView().activeId||releaseView().availableIds.at(-1);
  currentScenario=scenario(id);
  if(!currentScenario){main.innerHTML='<div class="panel"><h1>Dilemma niet gevonden</h1><p>Ga terug naar de kaart om een beschikbaar dilemma te kiezen.</p><a class="button" href="stad.html">Terug naar de kaart</a></div>';return}
  if(!canOpen(state,id)){
    main.innerHTML='<section class="panel locked-panel"><span class="eyebrow">Nog geen nieuws</span><h1>Dit dilemma is nog niet beschikbaar</h1><p>'+esc(releaseMessage())+'</p><div class="actions"><a class="button primary" href="journaal.html">Naar het huidige nieuws</a><button class="button outline" id="locked-code">Vrijgavecode invoeren</button></div></section>';
    $('#locked-code').onclick=()=>openNotifications();return;
  }
  state.visited[currentScenario.locatieId]=date();
  p=state.scenarios[id]||(state.scenarios[id]=freshProgress(currentScenario));
  persist();renderScenario();
}
function move(id){p.node=id;persist();renderScenario(true)}
function scenarioHelp(node){const hints={context:'Wie heeft er belang bij het buurthuis? Denk aan bezoekers, vrijwilligers en mensen die het gebouw onderhouden.',sources:'Lees welke informatie een feit of schatting is. Reacties van inwoners laten hun mening en belang zien. Wat weten we nog niet?',choice:'Gebruik ten minste één bron. Noem niet alleen jouw reden, maar ook wat jouw voorstel betekent voor iemand die anders denkt.',outcome:'Welke gevolgen zijn aannames? De stad moet kosten, veiligheid en de ervaringen van bezoekers nog controleren.',end:'Kies een concreet verbeterpunt. Welk gesprek, document of onderzoek kan jouw voorstel sterker maken?'};
  modal('klAAs denkt mee',img(robot('klaas'))+'<p>'+esc(currentScenario?.hints?.[node.type]||hints[node.type]||'Bekijk je voorstel en denk na over de verschillende perspectieven.')+'</p><p class="small muted">De hint geeft geen juiste politieke of persoonlijke keuze aan.</p>')}
function renderScenario(focus=false){
  if(p.status==='class'||p.status==='compare'){renderLessonStage(focus);return;}

  const s=currentScenario,node=s.nodes.find(n=>n.id===p.node)||s.nodes[0],r=robot(node.spreker),finished=isDone(p);
  const position=finished?4:steps.indexOf(node.type);
  main.innerHTML='<div class="page-heading"><div><h1>'+esc(s.titel)+'</h1><p>'+esc(locaties.find(l=>l.id===s.locatieId)?.naam)+' · '+esc(s.dimensie||'Burgerschap')+' · '+(finished?'Lestraject afgerond':p.status==='second'?'Ronde 2 — na de les':'Ronde 1 — vóór de les')+'</p></div><div class="cluster"><a class="button outline" href="stad.html?locatie='+s.locatieId+'">← Kaart</a><span class="small muted">'+(finished?'Afgerond':'Stap '+(position+1)+' / 5')+'</span><div class="progress-steps" aria-label="Voortgang">'+steps.map((_,i)=>'<span class="progress-step '+(i===position?'active':i<position?'past':'')+'"></span>').join('')+'</div></div></div><div class="scenario-layout"><aside class="speaker">'+img(finished?robot('klaas'):r)+'<div class="speaker-footer"><div><h2>'+esc(finished?'klAAs':r.naam)+'</h2><small>'+esc(finished?'Stadsgids':r.beroep)+'</small></div><button class="button outline" id="hint">Denk met mij mee</button></div></aside><section class="panel scenario-panel" id="stage" aria-labelledby="stage-title"></section></div>';
  $('#hint').onclick=()=>scenarioHelp(node);
  const stage=$('#stage');
  if(finished){
    stage.innerHTML='<h2 id="stage-title" tabindex="-1">Goed onderzocht!</h2><p class="narrative">Je hebt je voorstel onderbouwd en nagedacht over de gevolgen voor verschillende inwoners. Je kunt je werk in je portfolio bekijken.</p><div class="feedback-box"><strong>Jouw voorstel</strong><p>'+esc(getChoice(s,p)?.label)+'</p><p class="small">Beide invullingen, verklaringen en eindreflectie zijn bewaard. Download je bewijsstuk als PDF.</p></div><div class="actions bottom"><a class="button outline" href="krant.html?id='+encodeURIComponent(s.id)+'">Vervolg in de krant</a><a class="button primary" href="portfolio.html?id='+encodeURIComponent(s.id)+'">Naar mijn portfolio →</a></div>';

  }else if(node.type==='context'){
    stage.innerHTML='<h2 id="stage-title" tabindex="-1">'+titles.context+'</h2><p class="narrative">'+esc(node.tekst)+'</p><h3>Wat ga je oefenen?</h3><ul class="learning-points">'+s.leerdoelen.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><div class="actions bottom"><span class="small muted">Dit verhaal en de bedragen zijn fictief.</span><button class="button primary" id="next">Onderzoek starten →</button></div>';
    $('#next').onclick=()=>move(node.nextNode);
  }else if(node.type==='sources'){
    stage.innerHTML='<h2 id="stage-title" tabindex="-1">'+titles.sources+'</h2><p class="narrative">'+esc(node.tekst)+'</p><div class="source-list">'+s.bronnen.map(b=>'<button type="button" class="source-card '+(p.sources.includes(b.id)?'read':'')+'" data-source="'+b.id+'"><strong>'+esc(b.titel)+'</strong><small>'+esc(b.type)+' · '+(p.sources.includes(b.id)?'Bekeken ✓':'Open bron')+'</small></button>').join('')+'</div><p class="small muted">Open minstens één bron, liefst alle drie. Bekijk het verschil tussen feiten, schattingen en meningen.</p><div class="actions bottom"><button class="button outline" id="back">← Terug</button><button class="button primary" id="next" '+(!p.sources.length?'disabled':'')+'>Naar de keuze →</button></div>';
    document.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>{
      const src=s.bronnen.find(x=>x.id===b.dataset.source);
      if(!p.sources.includes(src.id)){p.sources.push(src.id);persist()}
      b.classList.add('read');b.querySelector('small').textContent=src.type+' · Bekeken ✓';$('#next').disabled=false;
      modal(src.titel,'<p class="eyebrow">'+esc(src.type)+'</p><p>'+esc(src.tekst)+'</p><button class="button" id="source-close">Terug naar bronnen</button>',()=>$('#source-close').onclick=()=>dialog.close());
    });
    $('#next').onclick=()=>move(node.nextNode);$('#back').onclick=()=>move(s.startNode);
  }else if(node.type==='choice'){
    stage.innerHTML='<h2 id="stage-title" tabindex="-1">'+titles.choice+'</h2><p class="narrative">'+esc(node.tekst)+'</p><form id="choice-form" class="choice-form"><div class="choice-options" role="group" aria-label="Kies een voorstel">'+node.keuzes.map(c=>'<label class="choice-option"><input type="radio" name="choice" value="'+c.id+'" required '+(p.choice===c.id?'checked':'')+'><span>'+esc(c.label)+'</span></label>').join('')+'</div><div class="argument-fields"><label class="field" id="own-field" '+(p.choice!=='eigen'?'hidden':'')+'>Mijn eigen voorstel<textarea id="own" maxlength="4000" placeholder="Beschrijf je voorstel" '+(p.choice==='eigen'?'required':'')+'>'+esc(p.own)+'</textarea></label><label class="field">Waarom kies je dit? Welke bron gebruik je?<textarea id="argument" required maxlength="4000" placeholder="Ik stel dit voor omdat…">'+esc(p.argument)+'</textarea></label><small class="muted">Gebruik geen echte persoonsgegevens.</small></div></form><div class="actions bottom"><button class="button outline" id="back">← Bronnen</button><button class="button primary" id="next" type="submit" form="choice-form">Bekijk gevolgen →</button></div>';
    $('#choice-form').addEventListener('change',e=>{if(e.target.name==='choice'){p.choice=e.target.value;$('#own-field').hidden=p.choice!=='eigen';$('#own').required=p.choice==='eigen';persist()}});
    $('#argument').oninput=e=>{p.argument=e.target.value;persist()};
    $('#own').oninput=e=>{p.own=e.target.value;persist()};
    $('#choice-form').onsubmit=e=>{e.preventDefault();const choice=getChoice(s,p);if(!choice||!p.argument.trim()||(choice.id==='eigen'&&!p.own.trim())){show('Vul je keuze en argumentatie in.');modal('Je voorstel is nog niet compleet','<p>Schrijf waarom je dit voorstel kiest en beschrijf je eigen voorstel als je die optie kiest.</p>');return}move(choice.nextNode)};
    $('#back').onclick=()=>move(nodeOf(s,'sources'));
  }else if(node.type==='outcome'){
    const c=getChoice(s,p);
    if(!c){move(nodeOf(s,'choice'));return}
    stage.innerHTML='<h2 id="stage-title" tabindex="-1">'+titles.outcome+'</h2><p class="small muted">Mogelijke gevolgen van jouw voorstel (vereenvoudigde simulatie)</p><ul class="consequences">'+c.gevolgen.map(x=>{const i=x.indexOf(':');return '<li><strong>'+esc(i>=0?x.slice(0,i):'Let op')+'</strong>'+esc(i>=0?x.slice(i+1).trim():x)+'</li>'}).join('')+'</ul><div class="feedback-box"><strong>klAAs:</strong> '+esc(c.feedback)+'</div><div class="actions bottom"><button class="button outline" id="back">← Keuze aanpassen</button><button class="button primary" id="next">Naar reflectie →</button></div>';
    $('#next').onclick=()=>move(node.nextNode);$('#back').onclick=()=>move(nodeOf(s,'choice'));
  }else if(node.type==='end'){
    stage.innerHTML='<h2 id="stage-title" tabindex="-1">'+titles.end+'</h2><p class="narrative">'+esc(node.tekst)+'</p><form id="reflection-form" class="reflection-fields"><label class="field">'+esc(node.reflectievragen[0])+'<textarea id="reflection1" required maxlength="4000" placeholder="Ik heb rekening gehouden met…">'+esc(p.reflection1)+'</textarea></label><label class="field">'+esc(node.reflectievragen[1])+'<textarea id="reflection2" required maxlength="4000" placeholder="Ik zou nog willen onderzoeken…">'+esc(p.reflection2)+'</textarea></label></form><p class="small muted">Je reflectie wordt samen met je voorstel en bronnen in je portfolio bewaard.</p><div class="actions bottom"><button class="button outline" id="back">← Gevolgen</button><button class="button primary" type="submit" form="reflection-form">'+(p.status==='second'?'Tweede invulling vastleggen':'Eerste invulling vastleggen')+'</button></div>';
    for(const id of ['reflection1','reflection2'])$('#'+id).oninput=e=>{p[id]=e.target.value;persist()};
    $('#reflection-form').onsubmit=e=>{e.preventDefault();if(!p.reflection1.trim()||!p.reflection2.trim()){modal('Reflectie ontbreekt','<p>Beantwoord beide vragen met je eigen woorden.</p>');return}modal('Invulling vastleggen?','<p>Na het vastleggen kun je deze invulling niet meer wijzigen. Je kunt beide invullingen na de les vergelijken.</p><div class="actions"><button class="button outline" id="cancel">Terug</button><button class="button primary" id="confirm">Vastleggen</button></div>',()=>{$('#cancel').onclick=()=>dialog.close();$('#confirm').onclick=()=>{if(complete(p,s)){persist();dialog.close();renderScenario(true)}}})};
    $('#back').onclick=()=>move(getChoice(s,p)?.nextNode||nodeOf(s,'choice'));
  }
  if(focus)$('#stage-title').focus();
}
function renderLessonStage(focus=false){
  const s=currentScenario, inClass=p.status==='class',rows=comparisons(s,p),i=Math.min(p.compareIndex||0,rows.length),row=rows[i];
  main.innerHTML='<div class="page-heading"><div><h1>'+esc(s.titel)+'</h1><p>'+(inClass?'Fase 3–5: verdieping, debat en referendum':'Fase 6: vergelijk je antwoorden')+'</p></div><a class="button outline" href="stad.html?locatie='+s.locatieId+'">← Kaart</a></div><div class="scenario-layout"><aside class="speaker">'+img(robot('klaas'))+'<div class="speaker-footer"><h2>klAAs</h2><small>'+(inClass?'Tijd voor de klas!':'Denk nog eens na.')+'</small></div></aside><section class="panel scenario-panel lesson-stage" id="stage"></section></div>';
  const stage=$('#stage');
  if(inClass){
   stage.innerHTML='<h2 id="stage-title" tabindex="-1">Je eerste invulling staat vast</h2><div class="class-steps"><div><b>3. Verdieping</b><small>Volg de PowerPoint van je docent.</small></div><div><b>4. Debat</b><small>Luister, onderbouw en reageer respectvol.</small></div><div><b>5. Referendum</b><small>Stem op één voorstel. De docent telt.</small></div></div><form id="class-form" class="class-form"><label class="field">Klassenuitslag (optioneel)<input id="vote-code" placeholder="Code van je docent" maxlength="100" autocomplete="off"></label><p class="small muted" id="vote-preview">Vraag je docent om de uitslagcode, als die er is.</p><label class="class-confirm"><input type="checkbox" id="class-confirm" required> Ik heb de klassikale les, discussie en stemming gevolgd.</label><div class="actions"><button class="button primary" type="submit">Start tweede invulling →</button></div></form>';
   const parse=()=>parseVoteCode(s,$('#vote-code').value);
   $('#vote-code').oninput=()=>{const result=parse();$('#vote-preview').textContent=result?'Uitslag ontvangen: '+result.total+' geldige stemmen.':result===false?'Ongeldige code of code van een ander dilemma.':'Vraag je docent om de uitslagcode, als die er is.';$('#vote-code').setCustomValidity(result===false?'Controleer de uitslagcode.':'')};
   $('#class-form').onsubmit=e=>{e.preventDefault();const result=parse();if(result===false)return;if(startSecond(p,s,{confirmed:$('#class-confirm').checked,result})){persist();renderScenario(true)}};
  }else if(row){
   stage.innerHTML='<div class="cluster"><h2 id="stage-title" tabindex="-1">Vraag '+(i+1)+' / '+rows.length+'</h2>'+tag(row.changed?'Gewijzigd':'Ongewijzigd',row.changed?'changed':'done')+'</div><p class="narrative"><strong>'+esc(row.label)+'</strong></p><div class="comparison-grid"><div><b>Vóór de les</b><p tabindex="0">'+esc(row.before)+'</p></div><div><b>Na de les</b><p tabindex="0">'+esc(row.after)+'</p></div></div><form id="compare-form" class="compare-form">'+(row.changed?'<label class="field">Wat is veranderd en waardoor? Noem bijvoorbeeld een argument uit het debat.<textarea id="explanation" required maxlength="4000" placeholder="Ik heb mijn antwoord aangepast omdat…">'+esc(p.explanations[row.key]||'')+'</textarea></label>':'<p class="small muted">Je antwoord is hetzelfde gebleven. Je licht je standpunt toe in de eindreflectie.</p>')+'</form><div class="actions bottom"><button class="button outline" id="prev" '+(i===0?'disabled':'')+'>← Vorige</button><button class="button primary" form="compare-form" type="submit">Volgende →</button></div>';
   const textarea=$('#explanation');if(textarea)textarea.oninput=()=>{p.explanations[row.key]=textarea.value;persist()};
   $('#prev').onclick=()=>{p.compareIndex=i-1;persist();renderLessonStage(true)};
   $('#compare-form').onsubmit=e=>{e.preventDefault();if(row.changed&&!p.explanations[row.key]?.trim()){textarea.setCustomValidity('Leg uit waardoor je antwoord is veranderd.');textarea.reportValidity();textarea.oninput=()=>{textarea.setCustomValidity('');p.explanations[row.key]=textarea.value;persist()};return}p.compareIndex=i+1;persist();renderLessonStage(true)};
  }else{
   stage.innerHTML='<h2 id="stage-title" tabindex="-1">Mijn eindreflectie</h2><p class="narrative">'+rows.filter(r=>r.changed).length+' van de '+rows.length+' antwoorden zijn veranderd. Het gaat niet om welke mening je hebt, maar hoe je erover nadenkt.</p><form id="final-form"><label class="field">Welk argument van een ander vond je belangrijk? Waarom blijf je bij je mening of ben je van mening veranderd?<textarea id="final-reflection" required maxlength="4000">'+esc(p.explanations.final||'')+'</textarea></label></form><div class="actions bottom"><button class="button outline" id="prev">← Vergelijken</button><button class="button primary" form="final-form" type="submit">Portfolio afronden ✓</button></div>';
   $('#final-reflection').oninput=e=>{p.explanations.final=e.target.value;persist()};
   $('#prev').onclick=()=>{p.compareIndex=Math.max(0,rows.length-1);persist();renderLessonStage(true)};
   $('#final-form').onsubmit=e=>{e.preventDefault();if(finishComparison(p,s)){persist();renderScenario(true)}else{p.compareIndex=Math.max(0,rows.findIndex(r=>r.changed&&!p.explanations[r.key]?.trim()));persist();renderLessonStage(true);show('Vul alle verklaringen en je eindreflectie in.')}};
  }
  if(focus)$('#stage-title').focus();
}
function renderPortfolio(){
  const completed=scenarios.filter(s=>isDone(state.scenarios[s.id])),available=scenarios.filter(s=>canOpen(state,s.id)),v=releaseView();
  const count=Object.keys(state.visited).length;
  if(!selectedReport){
    const fromURL=new URLSearchParams(location.search).get('id');
    selectedReport=available.find(s=>s.id===fromURL)?.id||v.activeId||completed.at(-1)?.id||available[0]?.id;
  }
  const s=available.find(s=>s.id===selectedReport)||available[0],rec=state.scenarios[s.id],done=isDone(rec);
  let report=done?portfolioText(s,rec,locaties.find(l=>l.id===s.locatieId),state.news):'';
  const viewed=available.filter(s=>state.news.opened[s.id]).length,heard=available.filter(s=>state.news.listened[s.id]).length;
  main.innerHTML='<div class="page-heading"><div><h1>Mijn portfolio</h1><p>Jouw lokale voortgang en bewijsstukken. Download voor Teams of OneNote.</p></div><a class="button outline" href="stad.html">← Stadskaart</a></div><div class="portfolio-layout"><section class="panel portfolio-summary"><h2>Mijn voortgang</h2><div class="stats"><div class="stat"><strong>'+count+' / 6</strong><small>Locaties bezocht</small></div><div class="stat"><strong>'+completed.length+' / '+scenarios.length+'</strong><small>Dilemma’s afgerond</small></div></div><div class="loc-progress">'+locaties.map(l=>'<div><span class="dot '+(state.visited[l.id]?'yes':'')+'" aria-hidden="true"></span>'+esc(l.naam)+'<span class="sr-only"> '+(state.visited[l.id]?'bezocht':'niet bezocht')+'</span></div>').join('')+'</div><p class="small muted">Nieuws: '+heard+' / '+available.length+' berichten afgespeeld · '+viewed+' / '+available.length+' artikelen geopend.</p><div class="actions"><button class="button outline" id="backup">Back-up JSON</button><button class="button outline" id="import">Importeren</button><button class="button outline" id="erase">Wissen</button><input type="file" id="import-file" accept=".json,application/json" hidden></div></section><section class="panel portfolio-record"><div class="cluster"><h2>Mijn bewijsstuk</h2>'+(done?tag(statusLabel(rec.status),'done'):'')+'</div><label class="report-label">Kies een dilemma<select id="report-select">'+available.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===s.id?'selected':'')+'>'+esc(x.titel)+' — '+esc(x.dimensie||'Burgerschap')+' — '+esc(statusLabel(status(x)))+'</option>').join('')+'</select></label>'+(done?'<pre class="record-text">'+esc(report)+'</pre><p class="small muted" id="pdf-release-status">'+(cleared(state,s.id)?'Afgerond · PDF blijft beschikbaar.':'Download de PDF om dit dilemma echt af te sluiten.')+'</p><div class="actions"><button class="button primary" id="export">Download portfolio (PDF)</button><button class="button outline" id="print">Afdrukken</button><button class="button outline" id="next-news">Volgend nieuws</button></div>':'<div class="record-empty"><h3>'+esc(s.titel)+'</h3><p class="muted">'+(rec?'Je dilemma is gestart. Rond beide invullingen, de klassikale les en je vergelijking af om je bewijsstuk te maken.':'Bekijk het nieuwsbericht en onderzoek dit dilemma om een bewijsstuk samen te stellen.')+'</p><div class="actions"><a class="button primary" href="'+(rec?'scenario.html?id='+encodeURIComponent(s.id):'krant.html?id='+encodeURIComponent(s.id))+'">'+(rec?'Dilemma voortzetten':'Lees het nieuwsbericht')+' →</a></div></div>')+'</section></div>'+(done?'<section class="print-only"><pre style="white-space:pre-wrap;font:inherit">'+esc(report)+'</pre></section>':'');
  $('#report-select').onchange=e=>{selectedReport=e.target.value;renderPortfolio();$('#report-select').focus()};
  $('#backup').onclick=()=>Storage.download('BurgerschAAp-backup.json',JSON.stringify(state,null,2),'application/json');
  $('#import').onclick=()=>$('#import-file').click();
  $('#import-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>1000000)throw Error('De back-up is te groot.');const imported=Storage.sanitize(JSON.parse(await file.text()),locaties,scenarios);modal('Back-up importeren?','<p>Je huidige lokale gegevens worden vervangen door deze back-up. Maak zo nodig eerst een back-up van je huidige gegevens.</p><div class="actions"><button class="button outline" id="cancel">Annuleren</button><button class="button primary" id="confirm">Importeren</button></div>',()=>{$('#cancel').onclick=()=>dialog.close();$('#confirm').onclick=()=>{state=imported;selectedReport=null;persist({replace:true});dialog.close();renderPortfolio();updateBell();showAnnouncement();show('Back-up geïmporteerd')}})}catch(error){modal('Importeren niet gelukt','<p>'+esc(error.message)+'</p>')}finally{e.target.value=''}};
  $('#erase').onclick=()=>modal('Lokale voortgang wissen?','<p>Alle bezochte locaties, voorstellen en reflecties op dit apparaat worden gewist. Exporteer eerst een back-up als je ze wilt bewaren.</p><div class="actions"><button class="button outline" id="cancel">Annuleren</button><button class="button danger" id="confirm">Alles wissen</button></div>',()=>{$('#cancel').onclick=()=>dialog.close();$('#confirm').onclick=()=>{if(Storage.clear()){state=Storage.blank();selectedReport=null;dialog.close();renderPortfolio();updateBell();showAnnouncement();show('Voortgang gewist')}else modal('Wissen niet gelukt','<p>Deze browser staat lokale opslag niet toe.</p>')}});
  $('#export')?.addEventListener('click',async()=>{const b=$('#export');b.disabled=true;$('#report-select').disabled=true;try{const bytes=await createPortfolioPdf(s,rec,locaties.find(l=>l.id===s.locatieId),state.news);Storage.download('BurgerschAAp-portfolio-'+s.id+'.pdf',bytes,'application/pdf');noteDownload(state,s.id);persist();updateBell();renderPortfolio();showAnnouncement();if($('#pdf-release-status'))$('#pdf-release-status').textContent=releaseMessage();show('PDF aangeboden als download. '+releaseMessage())}catch(e){modal('PDF maken niet gelukt','<p>'+esc(e.message)+'</p><p>Gebruik Afdrukken of maak een back-up van je werk.</p>')}finally{b.disabled=false;if($('#report-select'))$('#report-select').disabled=false}});
  $('#next-news')?.addEventListener('click',()=>openNotifications());
  $('#print')?.addEventListener('click',()=>window.print());

}
async function boot(){
  try{
    [robots,locaties,scenarios,news]=await Promise.all(['robots','locaties','scenarios','nieuws'].map(async name=>{const r=await fetch('data/'+name+'.json?v=0.6.1');if(!r.ok)throw Error('Bestand ontbreekt: '+name);return r.json()}));
    const missing=sequence.filter(([id])=>!scenarios.some(s=>s.id===id&&s.dimensie)||!news.items.some(n=>n.id===id)||!locaties.some(l=>l.scenarioIds.includes(id))).map(([id])=>id);
    if(missing.length)throw Error('Niet alle dilemma’s zijn bijgewerkt: '+missing.join(', ')+'. Upload de volledige data-map uit de herstelupdate.');
    Storage.syncTestReset();
    state=Storage.read(locaties,scenarios);
    const params=new URLSearchParams(location.search),code=params.get('vrijgave'),feedback=params.get('code-ok');
    let feedbackMessage='';
    if(page!=='docent'&&code!==null){
      const result=applyReleaseCode(state,code);
      feedbackMessage=!result.ok?'Deze vrijgavelink is ongeldig. Vraag de docent om de juiste code.':persist()?codeAcceptedMessage():'Vrijgave ontvangen, maar lokaal opslaan is niet beschikbaar.';
      params.delete('vrijgave');history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);
    }
    nav();
    const ctx={main,news:publicNews(),locaties,scenarios,state,persist,show,esc,modal,markNewsRead};
    if(page==='intro')renderIntro();else if(page==='stad')renderCity();else if(page==='scenario')startScenario();else if(page==='portfolio')renderPortfolio();else if(page==='docent')renderTeacher({main,scenarios,esc,show,modal});else if(page==='journaal')renderJournaal(ctx);else if(page==='krant')renderKrant(ctx);
    const announced=showAnnouncement();
    if(feedbackMessage){if(!announced||!feedbackMessage.startsWith('Vrijgave ontvangen t/m'))openNotifications(feedbackMessage);else show(feedbackMessage)}
    else if(feedback){history.replaceState(null,'',location.pathname+location.hash);if(!announced)openNotifications(codeAcceptedMessage());else show(codeAcceptedMessage())}
  }catch(error){console.error(error);main.innerHTML='<div class="panel"><h1>TerAAstad kon niet laden</h1><p>Controleer of alle updatebestanden in de juiste mappen staan. Open via GitHub Pages of een lokale webserver.</p><p class="small muted">'+esc(error.message)+'</p></div>'}
}
if(page==='intro')installTeacherShortcut(window,()=>location.assign('docent.html'),()=>dialog.open);
window.addEventListener('storage',e=>{
  if(Storage.isTestResetEvent(e)){location.reload();return}
  if(!state||page==='docent'||!Storage.releaseFromStorageEvent(e,state))return;
  updateBell();
  // A new release may arrive via another tab; keep the student's current form
  // intact. The notification and its link open the updated news view.
  showAnnouncement();
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
boot();
