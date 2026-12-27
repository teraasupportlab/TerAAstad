import {cityReport,cityProgress,previousAtLocation} from './city-progress.js?v=0.8.2';
import {getChoice,isDone,voteText} from './scenario.js?v=0.8.2';
const $=s=>document.querySelector(s);
const selectedId=()=>new URLSearchParams(location.search).get('id');

const stamp=()=>new Date().toISOString();
const link=(page,id)=>page+'.html?id='+encodeURIComponent(id);
const locationLink=(id,newsId)=>'stad.html?locatie='+encodeURIComponent(id)+(newsId?'&nieuws='+encodeURIComponent(newsId):'');
export function articleFor(news,id){return news.items.find(n=>n.id===id)}
export function editionView(news,id,requested){
  const editions=news.edities?.length?news.edities:[news.editie];
  const item=articleFor(news,id);
  const number=item?.editie??Number(requested);
  const editie=editions.find(e=>e.nummer===number)||editions.find(e=>e.nummer===articleFor(news,news.defaultId)?.editie)||editions.at(-1);
  return {...news,editie,edities:editions,items:news.items.filter(n=>(n.editie??1)===editie.nummer)};
}
const selectedEdition=()=>new URLSearchParams(location.search).get('editie');
const editionLink=(page,edition)=>page+'.html?editie='+encodeURIComponent(edition);
function editionSelect(news,esc){
  return '<label class="edition-picker"><span class="sr-only">Kies nieuwseditie</span><select id="edition-select" aria-label="Kies nieuwseditie">'+news.edities.map(e=>'<option value="'+esc(e.nummer)+'" '+(e.nummer===news.editie.nummer?'selected':'')+'>Editie '+esc(e.nummer)+'</option>').join('')+'</select></label>';
}
function bindEdition(page){$('#edition-select').onchange=e=>location.assign(editionLink(page,e.target.value))}

export function followupText(s,p){
  if(!isDone(p))return null;
  const c=getChoice(s,p);
  if(!c)return null;
  return {title:'Vervolg: '+s.titel,opening:'De redactie blikt terug op jouw voorstel: '+c.label+'. Dit zijn mogelijke gevolgen in de simulatie, geen besluiten of feiten over de echte wereld.',effects:c.gevolgen,closing:c.feedback,result:voteText(s,p.classroom?.result)};
}
export function openCityReport(ctx,id){
  const item=articleFor(ctx.news,id),s=ctx.scenarios.find(s=>s.id===id);
  if(!item||!s)return false;
  const result=cityReport(s,ctx.state.scenarios[id]);if(!result)return false;
  const {esc,modal}=ctx,loc=ctx.locaties.find(l=>l.id===s.locatieId),jr=ctx.robots?.find(r=>r.id==='journalistaa');
  const speech=['Hier is JournalistAA met een vervolgbericht uit TerAAstad.',s.titel,result.winnerLine,...result.collective.flatMap(x=>[x.label,...x.effects]),result.change,'Mogelijke gevolgen van jouw voorstel:',...result.personalEffects,result.fiction].join(' ');
  modal(result.title,'<div class="city-report"><div class="city-report-intro">'+(jr?'<img src="'+esc(jr.afbeelding)+'" alt="JournalistAA">':'')+'<div><span class="eyebrow">TerAA JournAAl · vervolgbericht</span><h3>'+esc(loc?.naam||'TerAAstad')+'</h3><p class="small">'+esc(result.fiction)+'</p></div></div><div class="city-speech"><button id="city-speak" class="button primary">▶ Luister naar JournalistAA</button><button id="city-stop" class="button outline" disabled>■ Stop</button><p class="small muted" id="city-speech-status" aria-live="polite">Lees mee of luister.</p></div><section class="city-report-box"><h3>Wat koos de klas?</h3><p>'+esc(result.winnerLine)+'</p>'+result.collective.map(w=>'<div class="city-winner"><strong>'+esc(w.label)+'</strong><ul>'+w.effects.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul></div>').join('')+'<details><summary>Bekijk de stemtelling</summary><p style="white-space:pre-line">'+esc(result.voteDetail)+'</p></details></section><section class="city-report-box"><h3>Jouw bijdrage</h3><p>'+esc(result.change)+'</p><p><strong>Mogelijke gevolgen van jouw voorstel:</strong></p><ul>'+result.personalEffects.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul><p>'+esc(result.closing)+'</p></section><div class="actions"><a class="button primary" href="portfolio.html?id='+encodeURIComponent(id)+'">Bekijk mijn portfolio →</a><a class="button outline" href="dashboard.html?locatie='+encodeURIComponent(s.locatieId)+'">Stad in ontwikkeling →</a></div></div>',()=>playDutchText(speech));
  return true;
}
function showFollowup(ctx,item){return openCityReport(ctx,item.id)}
// Only speech is normalized; the visual AA brand and transcript remain unchanged.
// A normal Dutch double vowel (e.g. "journaal" or "straat") is left intact.
export function speechText(text){
  return String(text)
    .replace(/\bTerr?\s*A\s*A\s*stad\b/gi,'Terraastad')
    .replace(/\bTerr?\s*A\s*A\s*krant\b/gi,'Terraakrant')
    .replace(/\bTerr?\s*A\s*A\b/gi,'Terraa')
    .replace(/\bJournalist\s*A\s*A\b/gi,'Journalista')
    .replace(/\bJournAAl\b/g,'journaal')
    .replace(/\bA\s+A\b/g,'A')
    .replace(/AA/g,(_,i,v)=>i===0||!/\p{L}/u.test(v[i-1])?'A':'a');
}
// Playback is initiated by the reader. No external API or prerecorded audio is used.
function browserSpeech(text,handlers={}){
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))throw Error('Voorlezen is niet beschikbaar in deze browser. Lees de tekst.');
  const synth=window.speechSynthesis,u=new SpeechSynthesisUtterance(speechText(text));
  u.lang='nl-NL';u.rate=0.94;u.pitch=1;u.volume=1;
  const voices=synth.getVoices();
  const nl=voices.filter(v=>/^nl([-_]|$)/i.test(v.lang));
  const preferred=nl.find(v=>v.lang.toLowerCase()==='nl-nl'&&v.localService&&v.default)||nl.find(v=>v.lang.toLowerCase()==='nl-nl'&&v.localService)||nl.find(v=>v.lang.toLowerCase()==='nl-nl')||nl.find(v=>v.localService)||nl[0];
  const voice=handlers.voiceIndex>0&&nl.length>1?nl[handlers.voiceIndex%nl.length]:preferred;
  if(voices.length&&!voice)throw Error('Er is geen Nederlandse browserstem beschikbaar. Installeer of kies een Nederlandse stem in je apparaatinstellingen, of lees het transcript.');
  if(voice)u.voice=voice;
  if(handlers.voiceIndex>0)u.pitch=handlers.voiceIndex%2?0.98:1.04;
  u.onstart=handlers.onstart||null;u.onend=handlers.onend||null;u.onerror=handlers.onerror||null;
  synth.speak(u);return u;
}
// Shared deliberate playback for a follow-up report or the final greeting.
export function playDutchText(text){
 const play=$('#city-speak'),stopButton=$('#city-stop'),status=$('#city-speech-status'),dlg=$('#dialog');
 if(!play||!stopButton||!status||!dlg)return;
 let token=0,playing=false;
 const stop=(message='Voorlezen gestopt.')=>{token++;const was=playing;playing=false;if(was)window.speechSynthesis?.cancel();play.disabled=false;stopButton.disabled=true;status.textContent=message};
 play.onclick=()=>{stop('');const t=++token;playing=true;play.disabled=true;stopButton.disabled=false;status.textContent='Wordt voorgelezen…';try{browserSpeech(text,{onend:()=>{if(t===token)stop('Voorlezen afgelopen.')},onerror:()=>{if(t===token)stop('Voorlezen lukt niet. Lees de tekst.')}})}catch(e){stop(e.message)}};
 stopButton.onclick=()=>stop();
 dlg.addEventListener('close',()=>{token++;if(playing){playing=false;window.speechSynthesis?.cancel()}},{once:true});
 window.addEventListener('pagehide',()=>{token++;if(playing){playing=false;window.speechSynthesis?.cancel()}},{once:true});
}
// Use the visible silhouette rather than the padded PNG canvas to size each
// character. This also handles a replacement ReporterAA in the user's robots/ map.
export function spriteMetrics(rgba,w,h){
  if(!w||!h||rgba?.length!==w*h*4)return null;
  let left=w,right=-1,top=h,bottom=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(rgba[(y*w+x)*4+3]<64)continue;
    if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y;
  }
  if(bottom<top)return null;
  const visibleHeight=bottom-top+1;
  // Limit extreme crops, e.g. a malformed replacement image.
  const scale=Math.min(2,h/visibleHeight);
  return {scale,bottom:-(h-bottom-1)/h*scale*100,shift:((w-1)/2-(left+right)/2)/w*100};
}
function fitReportageSprite(img){
  if(!img?.naturalWidth||!img?.naturalHeight||!document.createElement)return;
  try{
    const factor=Math.min(1,256/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(img.naturalWidth*factor));
    canvas.height=Math.max(1,Math.round(img.naturalHeight*factor));
    const c=canvas.getContext('2d',{willReadFrequently:true});
    if(!c)return;
    c.drawImage(img,0,0,canvas.width,canvas.height);
    const m=spriteMetrics(c.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);
    if(!m)return;
    img.style.setProperty('--sprite-scale',String(m.scale));
    img.style.setProperty('--sprite-bottom',m.bottom+'%');
    img.style.setProperty('--sprite-shift',m.shift+'%');
  }catch{/* Same-size fallback for images without readable pixels. */}
}
function bindReportageSprite(img){
  if(!img)return;
  const fit=()=>fitReportageSprite(img);
  const fallback=()=>{
    if(!img.dataset.fallback||img.dataset.fallbackUsed)return;
    img.dataset.fallbackUsed='1';img.src=img.dataset.fallback;
  };
  img.addEventListener('load',fit);img.addEventListener('error',fallback);
  if(img.complete){if(img.naturalWidth)fit();else fallback();}
}
// Keep the interviewees in the same positions throughout the conversation.
// If there are three or more contributors, bring the next off-camera guest
// into the second position, rather than swapping visible robots on each line.
export function visibleReportageGuests(guests,previous,requested){
  const next=previous.filter(id=>guests.includes(id)).slice(0,2);
  for(const id of guests)if(next.length<2&&!next.includes(id))next.push(id);
  if(requested&&guests.includes(requested)&&!next.includes(requested))
    next[Math.min(1,next.length)]=requested;
  return next;
}
// A local, fictional report. The transcript remains usable without speech.
export function openInterview(ctx,item){
  if(!item?.interview||!ctx.news.items.some(n=>n.id===item.id))return false;
  const {esc,modal}=ctx,report=item.interview,turns=report.gesprek;
  const roster=[...new Set(turns.map(t=>t.spreker))];
  const person=id=>ctx.robots?.find(r=>r.id===id);
  const name=id=>person(id)?.naam||id;
  ctx.markNewsRead?.(item.id);
  let token=0,playing=false,position=-1;
  const reporter=roster[0],guests=roster.filter(id=>id!==reporter),beeld=report.beeld;
  const sceneValid=beeld&&/^assets\/reportages\/scenes-\d{2}\.png$/.test(beeld.asset)&&[0,1].includes(beeld.kolom)&&[0,1].includes(beeld.rij);
  const sceneStyle=sceneValid?'background-image:url(&quot;'+esc(beeld.asset)+'&quot;);background-size:200% 200%;background-position:'+(beeld.kolom?100:0)+'% '+(beeld.rij?100:0)+'%':'';
  let visibleGuests=guests.slice(0,2);
  const cast=roster.map((id,k)=>{
    const robot=person(id),primary=robot?.reportageAfbeelding||robot?.afbeelding;
    const fallback=robot?.reportageAfbeelding&&robot.afbeelding!==primary?robot.afbeelding:'';
    return '<div class="location-robot" id="scene-robot-'+k+'" data-interview-person="'+esc(id)+'" data-facing="'+(id===reporter?'right':'left')+'" data-slot="'+(k===0?'reporter':k===1?'guest-one':k===2?'guest-two':'offscreen')+'"><div class="sprite-frame">'+(robot?'<img id="scene-sprite-'+k+'" src="'+esc(primary)+'"'+(fallback?' data-fallback="'+esc(fallback)+'"':'')+' alt="'+esc(name(id))+'">':'')+'</div><span class="scene-name">'+esc(name(id))+'</span></div>';
  }).join('');
  const preview=ctx.preview;
  const previewLink=(id,label)=>id?'<a class="button outline" href="docent.html?id='+encodeURIComponent(id)+'&amp;test=reportage">'+label+'</a>':'';
  const previewActions=preview?previewLink(preview.previous,'← Vorige reportage')+previewLink(preview.next,'Volgende reportage →'):'';
  const previewBanner=preview?'<div class="preview-banner"><strong>TESTMODUS · '+preview.number+' / '+preview.total+'</strong><span>Leerlingvoortgang, vrijgaven en antwoorden blijven ongewijzigd.</span></div>':'';
  modal(preview?'Testreportage · '+item.titel:'Reportage op locatie','<section class="interview">'+previewBanner+'<figure class="location-shot"><div class="location-stage" id="location-stage" style="'+sceneStyle+'" role="img" aria-label="'+esc(beeld?.omschrijving||report.locatie)+'"><div class="location-camera"><span class="loc-channel">TerAA <b>JournAAl</b></span><span class="loc-tag">OP LOCATIE</span></div>'+cast+'<div class="location-lower"><span id="scene-speaker">'+esc(name(reporter))+' · verslaggever</span><strong>'+esc(report.locatie)+'</strong><small>Fictieve reportage</small></div></div><figcaption>'+esc(beeld?.omschrijving||'Fictieve impressie uit TerAAstad')+'</figcaption></figure><div class="reportage-participants"><span>In gesprek:</span> '+roster.map(id=>esc(name(id))).join(' · ')+'</div><div class="interview-controls"><button class="button primary" id="interview-play">▶ Speel interview</button><button class="button outline" id="interview-stop" disabled>■ Stop</button><button class="button outline" id="interview-evidence" aria-pressed="false">Probleem in beeld</button><span id="interview-status" role="status">Lees mee of luister.</span></div><ol class="interview-transcript" id="interview-transcript">'+turns.map((t,i)=>'<li id="interview-line-'+i+'"><b>'+esc(name(t.spreker))+'</b><p>'+esc(t.tekst)+'</p></li>').join('')+'</ol><div class="actions"><button class="button outline" id="interview-close">Sluiten</button>'+(preview?previewActions:ctx.routeAction?.(item.id,{fromNews:true,prefix:true})||'')+'</div></section>',()=>{
    const dlg=$('#dialog');
    roster.forEach((id,k)=>bindReportageSprite($('#scene-sprite-'+k)));
    function setStatus(v){if($('#interview-status'))$('#interview-status').textContent=v}
    function active(i){
      if(position>=0)$('#interview-line-'+position)?.classList.remove('current');
      position=i;
      const speaker=i>=0?turns[i].spreker:reporter;
      // ReporterAA faces the citizens. The active guest stays in their
      // position; only an off-camera participant requires a change of cast.
      const requested=speaker===reporter?turns.slice(Math.max(0,i+1)).find(t=>t.spreker!==reporter)?.spreker:speaker;
      visibleGuests=i<0?guests.slice(0,2):visibleReportageGuests(guests,visibleGuests,requested);
      const [firstGuest,secondGuest]=visibleGuests;
      roster.forEach((id,k)=>{const el=$('#scene-robot-'+k);if(!el)return;el.dataset.slot=id===reporter?'reporter':id===firstGuest?'guest-one':id===secondGuest?'guest-two':'offscreen';el.classList.toggle('speaking',i>=0&&id===speaker)});
      if($('#scene-speaker'))$('#scene-speaker').textContent=name(speaker)+(speaker===reporter?' · verslaggever':' · '+(person(speaker)?.beroep||'inwoner'));
      if(i>=0){const el=$('#interview-line-'+i);el?.classList.add('current');const sc=$('#interview-transcript');if(sc&&el)sc.scrollTop=Math.max(0,el.offsetTop-8)}
    }
    function stop(status='Interview gestopt.'){
      token++;playing=false;
      window.speechSynthesis?.cancel();active(-1);
      if($('#interview-play'))$('#interview-play').disabled=false;
      if($('#interview-stop'))$('#interview-stop').disabled=true;
      setStatus(status);
    }
    function next(t,i){
      if(t!==token||!playing)return;
      if(i>=turns.length){stop(preview?'Testinterview afgelopen.':'Interview afgelopen. Je kunt verder met het dilemma.');return}
      const line=turns[i];active(i);setStatus(name(line.spreker)+' spreekt…');
      try{browserSpeech(line.tekst,{voiceIndex:roster.indexOf(line.spreker),onend:()=>next(t,i+1),onerror:()=>{if(t===token)stop('Voorlezen lukt niet. Lees het gesprek hieronder.')}})}
      catch(e){stop(e.message)}
    }
    $('#interview-play').onclick=()=>{stop('');playing=true;$('#interview-play').disabled=true;$('#interview-stop').disabled=false;next(token,0)};
    $('#interview-stop').onclick=()=>stop();
    let evidence=false;$('#interview-evidence').onclick=()=>{evidence=!evidence;$('#location-stage').classList.toggle('evidence-view',evidence);$('#interview-evidence').setAttribute?.('aria-pressed',String(evidence));$('#interview-evidence').textContent=evidence?'Terug naar interview':'Probleem in beeld'};
    $('#interview-close').onclick=()=>{stop();dlg.close()};
    dlg.addEventListener('close',()=>{token++;if(playing){playing=false;window.speechSynthesis?.cancel()}},{once:true});
    window.addEventListener('pagehide',()=>{token++;window.speechSynthesis?.cancel()},{once:true});
  });
  return true;
}
export function renderJournaal(ctx){
  const {main,news:allNews,locaties,state,esc,persist,show,modal}=ctx;
  const news=editionView(allNews,selectedId(),selectedEdition());
  let index=Math.max(0,news.items.findIndex(n=>n.id===selectedId())),token=0,current=null,playing=false,queue=[];
  const selected=()=>news.items[index];
  const locName=id=>locaties.find(l=>l.id===id)?.naam||id;
  main.innerHTML='<div class="page-heading news-heading"><div><h1>TerAA JournAAl</h1><p>Stap 1 van 6 · Bekijk het nieuws of lees de krant en ga daarna naar je dilemma.</p></div><div class="cluster edition-controls">'+editionSelect(news,esc)+'<a class="button outline" href="'+editionLink('krant',news.editie.nummer)+'">Lees De TerAAkrant →</a></div></div>'+
  '<div class="broadcast-layout"><section class="broadcast-panel" aria-label="Journaalspeler"><div class="tv-screen"><div class="studio-frame"><img src="assets/nieuws/studio.webp" alt="JournalistAA in de televisiestudio"><span class="anchor-mouth" aria-hidden="true"></span></div><span class="tv-brand">TerAA <strong>JournAAl</strong></span><span class="tv-edition">EDITIE '+esc(news.editie.nummer)+'</span><div class="tv-lower"><span>JournalistAA · nieuwslezer</span><strong id="tv-headline"></strong></div></div>'+
  '<div class="broadcast-controls"><button class="button primary" id="play-all">▶ Hele uitzending</button><button class="button outline" id="play-item">▶ Dit bericht</button><button class="button outline" id="stop" disabled>■ Stop</button><button class="button outline" id="transcript">Lees tekst</button></div><p class="broadcast-status" id="broadcast-status" role="status">Kies afspelen. De voorleesstem komt uit je browser.</p></section>'+
  '<aside class="bulletin" aria-label="Nieuwsberichten"><div class="bulletin-heading"><h2>In deze uitzending</h2><small>'+esc(news.editie.datum)+' · fictief nieuws</small></div><div class="bulletin-list" id="bulletin-list"></div>'+(allNews.defaultId?'<p class="small bulletin-archive-note">'+(allNews.finished?'Alle dilemma’s zijn afgerond.':allNews.waiting?'Wacht op de volgende vrijgavecode van je docent.':'Eén dilemma per editie. Herbekijk eerdere berichten via het editiemenu.')+'</p>':'')+'<div id="bulletin-actions"></div></aside></div>';
  function setStatus(s){$('#broadcast-status').textContent=s;show(s)}
  function refresh(){
    const n=selected();
    const earlier=previousAtLocation(cityProgress(state,ctx.scenarios),n.locaties[0],n.id);
    $('#tv-headline').textContent=n.titel;
    $('#bulletin-list').innerHTML=news.items.map((item,i)=>'<button class="bulletin-item" data-index="'+i+'" aria-pressed="'+(i===index)+'"><span class="bulletin-nr">'+String(i+1).padStart(2,'0')+'</span><span><small>'+esc(item.rubriek)+(state.news.listened[item.id]?' · Afgespeeld ✓':'')+'</small><strong>'+esc(item.titel)+'</strong></span></button>').join('');
    for(const b of document.querySelectorAll('.bulletin-item'))b.onclick=()=>{stop(false);index=Number(b.dataset.index);refresh();setStatus('Bericht geselecteerd. Kies Dit bericht om het af te spelen.');document.querySelector('[data-index="'+index+'"]').focus()};
    $('#bulletin-actions').innerHTML='<div class="news-links"><a class="button outline" href="'+link('krant',n.id)+'">Lees artikel</a><a class="button outline" href="'+locationLink(n.locaties[0],n.id)+'">Bezoek '+esc(locName(n.locaties[0]))+'</a></div>'+(earlier?'<a class="city-previous" href="dashboard.html?locatie='+encodeURIComponent(n.locaties[0])+'">Eerder op deze locatie →</a>':'')+(n.interview?'<button class="button interview-launch" id="location-interview">🎙 ReporterAA op locatie →</button>':'')+'<div class="news-route-action">'+(ctx.routeAction?.(n.id,{fromNews:true,prefix:true})||'')+'</div>'+(isDone(state.scenarios[n.id])?'<button class="followup-button" id="news-followup">Vervolgjournaal →</button>':'');
    $('#location-interview')?.addEventListener('click',()=>{stop(false);openInterview(ctx,n)});
    $('#news-followup')?.addEventListener('click',()=>{stop(false);showFollowup(ctx,n)});
    $('#stop').disabled=!playing;
    $('#play-all').disabled=playing;$('#play-item').disabled=playing;
    $('.tv-screen').classList.toggle('on-air',playing);if(!playing)$('.tv-screen').classList.remove('speaking');
  }
  function stop(report=true){
    token++;playing=false;queue=[];current=null;
    if('speechSynthesis' in window)window.speechSynthesis.cancel();
    refresh();if(report)setStatus('Uitzending gestopt.');
  }
  function finish(){
    playing=false;current=null;refresh();setStatus('Uitzending afgelopen. Lees de krant of ga verder met je dilemma.');
  }
  function next(t){
    if(t!==token)return;
    const part=queue.shift();
    if(!part){finish();return}
    if(part.item!==undefined)index=part.item;
    refresh();
    setStatus(part.item===undefined?'JournalistAA spreekt…':'JournalistAA leest: '+selected().titel);
    try{
      current=browserSpeech(part.text,{onstart:()=>{if(t===token)$('.tv-screen').classList.add('speaking')},onend:()=>{
        if(t!==token)return;
        $('.tv-screen').classList.remove('speaking');
        if(part.item!==undefined){state.news.listened[news.items[part.item].id]=stamp();ctx.markNewsRead?.(news.items[part.item].id);persist()}
        next(t);
      },onerror:e=>{
        if(t!==token)return;
        stop(false);setStatus('Voorlezen lukte niet. Lees het transcript of controleer de Nederlandse stem van je browser.');
      }});
    }catch(error){stop(false);setStatus(error.message)}
  }
  function start(all){
    stop(false);playing=true;
    queue=all?[{text:news.opening},...news.items.map((n,i)=>({text:n.journaal,item:i})),{text:news.closing}]:[{text:selected().journaal,item:index}];
    if(all)index=0;
    refresh();next(token);
  }
  bindEdition('journaal');
  $('#play-all').onclick=()=>start(true);
  $('#play-item').onclick=()=>start(false);
  $('#stop').onclick=()=>stop();
  $('#transcript').onclick=()=>{const n=selected();ctx.markNewsRead?.(n.id);stop(false);modal('Transcript – '+n.titel,'<p>'+esc(n.journaal)+'</p><div class="actions"><a class="button outline" href="'+link('krant',n.id)+'">Lees achtergrond</a>'+(ctx.routeAction?.(n.id,{fromNews:true,prefix:true})||'')+'</div>')};
  window.addEventListener('pagehide',()=>{token++;if('speechSynthesis' in window)window.speechSynthesis.cancel()},{once:true});
  refresh();
  const query=new URLSearchParams(location.search);
  if(query.get('interview')==='1'&&selectedId()===selected().id)openInterview(ctx,selected());
  else if(query.get('vervolg')==='1'&&selectedId()===selected().id&&cityProgress(state,ctx.scenarios).completed.some(r=>r.id===selected().id))openCityReport(ctx,selected().id);
}
export function renderKrant(ctx){
  const {main,news:allNews,locaties,state,esc,persist,show}=ctx;
  const news=editionView(allNews,selectedId(),selectedEdition());
  const edition=news.editie,n=articleFor(news,selectedId()),locName=id=>locaties.find(l=>l.id===id)?.naam||id;
  const masthead='<div class="paper-masthead"><div class="paper-edition"><strong>EDITIE '+esc(edition.nummer)+'</strong><span>'+esc(edition.datum)+'</span>'+editionSelect(news,esc)+'</div><div><h1>De TerAAkrant</h1><p>'+esc(edition.intro)+'</p></div><div class="paper-fiction">Fictieve<br>onderwijskrant</div></div>';
  const strip='<div class="paper-strip"><span>TERAASTAD</span><span>'+esc(edition.strip||'SAMENLEVEN · GEMEENTE · MEDIA')+'</span><span>REDACTIE: JournalistAA</span></div>';
  const badge=item=>isDone(state.scenarios[item.id])?'<span class="paper-read">Vervolg beschikbaar</span>':state.news.opened[item.id]?'<span class="paper-read">Bekeken ✓</span>':'';
  if(!n){
    const first=news.items[0],rest=news.items.slice(1);
    main.innerHTML='<div class="paper newspaper-cover">'+masthead+strip+'<div class="paper-cover-grid '+(news.items.length===1?'single-edition':'')+'"><a class="paper-lead" href="'+link('krant',first.id)+'"><div class="paper-category">'+esc(first.rubriek)+' '+badge(first)+'</div><h2>'+esc(first.titel)+'</h2><p class="paper-dek">'+esc(first.ondertitel)+'</p><img src="'+esc(first.foto)+'" alt="'+esc(first.fotoAlt)+'"><span class="paper-caption">'+esc(first.fotoBijschrift)+'</span><span class="paper-more">Lees het artikel →</span></a><div class="paper-side">'+(news.items.length===1?'<section class="paper-archive"><h2>Nieuwsarchief</h2><p>'+(allNews.finished?'Alle dilemma’s zijn afgerond.':allNews.waiting?'Er is nog geen nieuw bericht. Wacht op de volgende vrijgavecode van je docent.':'Elke editie brengt één nieuw dilemma. Eerdere berichten kun je teruglezen via het editiemenu.')+'</p>'+allNews.items.filter(item=>item.id!==first.id).slice(-3).reverse().map(item=>'<a href="'+link('krant',item.id)+'"><small>Editie '+esc(item.editie)+'</small><strong>'+esc(item.titel)+'</strong></a>').join('')+(allNews.items.length===1?'<p class="small muted">Dit is de eerste editie.</p>':'')+'</section>':'')+rest.map(item=>'<a class="paper-story" href="'+link('krant',item.id)+'"><span class="paper-category">'+esc(item.rubriek)+' '+badge(item)+'</span><h2>'+esc(item.titel)+'</h2><p>'+esc(item.ondertitel)+'</p><span class="paper-more">Lees het artikel →</span></a>').join('')+'</div></div><footer class="paper-footer"><span>'+esc(edition.fictief)+'</span><div class="paper-nav"><button class="paper-follow" id="print-paper">Afdrukken</button><a href="'+editionLink('journaal',edition.nummer)+'">Bekijk het Journaal →</a></div></footer></div>';
  }else{
    state.news.opened[n.id]=stamp();ctx.markNewsRead?.(n.id);persist();
    const next=news.items[(news.items.indexOf(n)+1)%news.items.length];
    main.innerHTML='<article class="paper newspaper-article">'+masthead+strip+'<div class="paper-article-heading"><div class="paper-category">'+esc(n.rubriek)+' · JournalistAA '+badge(n)+'</div><h2>'+esc(n.titel)+'</h2><p class="paper-dek">'+esc(n.ondertitel)+'</p></div><div class="paper-article-grid"><figure class="paper-figure"><img src="'+esc(n.foto)+'" alt="'+esc(n.fotoAlt)+'"><figcaption>'+esc(n.fotoBijschrift)+'</figcaption><blockquote>'+esc(n.citaat)+'<cite>— '+esc(n.citaatNaam)+'</cite></blockquote></figure><div class="article-copy"><div class="paper-columns">'+n.alinea.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div><p class="paper-source"><b>Bronnen:</b> '+esc(n.bron)+'</p><div class="paper-question"><b>'+esc(n.vraag)+'</b></div></div></div><footer class="paper-footer article-footer"><div class="paper-nav"><a href="'+editionLink('krant',edition.nummer)+'">← Voorpagina</a><button class="paper-follow" id="print-paper">Afdrukken</button>'+(news.items.length>1?'<a href="'+link('krant',next.id)+'">Volgend artikel →</a>':'')+'</div><div class="paper-actions">'+(isDone(state.scenarios[n.id])?'<button class="paper-follow" id="paper-followup">Vervolgbericht</button>':'')+(n.interview?'<a class="paper-interview" href="'+link('journaal',n.id)+'&interview=1">🎙 Interview</a>':'')+'<a href="'+locationLink(n.locaties[1],n.id)+'">'+esc(locName(n.locaties[1]))+'</a><a href="'+locationLink(n.locaties[0],n.id)+'">'+esc(locName(n.locaties[0]))+'</a>'+(ctx.routeAction?.(n.id,{fromNews:true,prefix:true})||'')+'</div></footer></article>';
    $('#paper-followup')?.addEventListener('click',()=>showFollowup(ctx,n));
    show('Artikel geopend: '+n.titel);
  }
  bindEdition('krant');
  $('#print-paper')?.addEventListener('click',()=>window.print());
}
