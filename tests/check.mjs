import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
const errors=[];
try{
 for(const viewport of [{width:1000,height:500},{width:390,height:844}]){
  const ctx=await browser.newContext({viewport,acceptDownloads:true});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  const nav=async(path)=>{await p.goto(base+path);await p.locator('header .brand').waitFor()};
  await nav('index.html');
  await p.getByText('Versie 0.7.0', {exact:false}).waitFor();
  assert.equal(await p.locator('header a[href="docent.html"]').count(),0);
  await p.locator('.news-toast').waitFor();
  assert.match(await p.locator('.news-toast').innerText(),/Buurthuis/);
  await p.locator('.toast-close').click();
  await p.keyboard.press('Shift+KeyA');assert(p.url().endsWith('index.html'));
  await p.keyboard.press('Shift');await p.waitForURL('**/docent.html');
  await p.locator('#teacher-select').waitFor();
  assert.equal(await p.locator('a[href="powerpoints/buurthuis-01.pptx"]').count(),1);
  await p.locator('#teacher-release').click();
  await p.locator('#release-next').click();
  const releaseLink=await p.locator('#teacher-release-link').inputValue();
  const releaseCode=await p.locator('#teacher-release-code').inputValue();
  assert.equal(new URL(releaseLink).searchParams.get('vrijgave'),releaseCode);
  await p.locator('#release-select-1').click();assert.equal(await p.locator('#teacher-release-code').inputValue(),'AA-NIEUWS-01-START');await p.locator('#release-select-2').click();assert.equal(await p.locator('#teacher-release-code').inputValue(),releaseCode);
  await p.locator('#teacher-lesson').click();
  await p.locator('[data-vote=vast]').fill('8');await p.locator('[data-vote=tijdelijk]').fill('5');await p.locator('[data-vote=overleg]').fill('2');
  const code=await p.locator('#result-code').inputValue();assert.equal(code,'AA:buurthuis-01:8,5,2,0');
  await nav('scenario.html?id=plein-01');
  await p.getByText('Dit dilemma is nog niet beschikbaar').waitFor();
  await p.locator('#locked-code').click();
  await p.locator('#release-code').fill(releaseCode);
  await p.locator('#release-code-form button[type=submit]').click();
  await p.waitForURL('**/index.html*');
  if(await p.locator('#dialog').evaluate(e=>e.open))await p.locator('.dialog-close').click();
  await nav('scenario.html?id=plein-01');await p.getByText('Dit dilemma is nog niet beschikbaar').waitFor();
  await nav('journaal.html?id=plein-01');assert.match(await p.locator('#tv-headline').innerText(),/Buurthuis/);
  await nav('scenario.html?id=buurthuis-01');assert.match(await p.locator('.route-speaker [aria-current=step]').innerText(),/Eerste invulling/);
  async function fill(choice,suffix){
   await p.locator('#next').click();await p.locator('[data-source="bron-1"]').click();await p.locator('#source-close').click();await p.locator('#next').click();
   await p.locator('input[value='+choice+']').check();await p.locator('#argument').fill('Mijn onderbouwing '+suffix);await p.locator('#next').click();await p.locator('#next').click();
   await p.locator('#reflection1').fill('Ik heb ook andere belangen afgewogen.');await p.locator('#reflection2').fill('Ik wil veiligheid onderzoeken.');
   await p.locator('button[form=reflection-form]').click();await p.locator('#confirm').click();
  }
  await fill('vast','voor de les');await p.getByText('Je eerste invulling staat vast').waitFor();assert.match(await p.locator('.route-speaker [aria-current=step]').innerText(),/Klassikale les/);await nav('index.html');assert.match(await p.locator('.guided-intro [aria-current=step]').innerText(),/Klassikale les/);await p.locator('.guided-intro .button.primary').click();await p.locator('#class-form').waitFor();
  await p.reload();await p.locator('#vote-code').fill(code);await p.locator('#class-confirm').check();await p.getByRole('button',{name:'Start tweede invulling'}).click();
  await fill('tijdelijk','na de les');await p.locator('.compare-form').waitFor();
  while(await p.locator('#compare-form').count()){
   if(await p.locator('#explanation').count())await p.locator('#explanation').fill('Ik heb mijn antwoord aangepast door de discussie.');
   await p.locator('button[form=compare-form]').click();
  }
  await p.locator('#final-reflection').fill('Ik heb geleerd om meerdere belangen af te wegen.');await p.locator('button[form=final-form]').click();
  await p.getByRole('link',{name:'Naar mijn portfolio'}).click();await p.locator('#export').waitFor();
  assert.match(await p.locator('.record-text').innerText(),/voor de les/);
  const event=p.waitForEvent('download');await p.locator('#export').click();const download=await event;assert.match(download.suggestedFilename(),/\.pdf$/);
  await p.locator('.news-toast').waitFor();assert.match(await p.locator('.news-toast').innerText(),/Groen of parkeren/);
  await p.locator('.toast-close').click();
  await nav('scenario.html?id=plein-01');await p.getByText('De situatie',{exact:true}).waitFor();assert(await p.locator('#next').count());
  await nav('scenario.html?id=bericht-01');await p.getByText('Dit dilemma is nog niet beschikbaar').waitFor();
  await nav('journaal.html');assert.match(await p.locator('#tv-headline').innerText(),/Groen of parkeren/);
  await p.locator('#edition-select').selectOption('1');await p.waitForURL('**/journaal.html?editie=1');assert.match(await p.locator('#tv-headline').innerText(),/Buurthuis/);
  for(const path of ['index.html','journaal.html','krant.html','stad.html','docent.html','portfolio.html']){await nav(path);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' horizontale overloop');}
  await ctx.close();console.log('PASS browserroute desktop/mobiel '+viewport.width);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
