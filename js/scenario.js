export function freshProgress(s,revisions=0){return {version:s.versie,status:'started',node:s.startNode,sources:[],choice:'',argument:'',own:'',reflection1:'',reflection2:'',startedAt:new Date().toISOString(),completedAt:'',revisions};}
export function getChoice(s,p){return s.nodes.find(n=>n.type==='choice').keuzes.find(k=>k.id===p.choice);}
export function statusLabel(status){return status==='revised'?'Herzien':status==='completed'?'Afgerond':status==='started'?'Gestart':'Nog niet gestart';}
export function complete(p){p.status=p.revisions?'revised':'completed';p.completedAt=new Date().toISOString();}
export function portfolioText(s,p,locatie){
  const c=getChoice(s,p);
  return ['BURGERSCHAAP — TERAASTAD','Portfolio: fictieve burgerschapsopdracht','',s.titel,'Locatie: '+locatie.naam,'Scenario: '+s.id+' · versie '+s.versie,'Afgerond: '+new Date(p.completedAt).toLocaleString('nl-NL'),'Status: '+statusLabel(p.status),'','LEERDOELEN',...s.leerdoelen.map(x=>'• '+x),'','GERAADPLEEGDE BRONNEN',...s.bronnen.filter(b=>p.sources.includes(b.id)).map(b=>'• '+b.titel+' ('+b.type+')'),'','MIJN KEUZE',c?.label||'',p.choice==='eigen'?'Eigen voorstel: '+p.own:'','Mijn argumentatie: '+p.argument,'','MOGELIJKE GEVOLGEN',...(c?.gevolgen||[]).map(x=>'• '+x),'','REFLECTIE',s.nodes.find(n=>n.type==='end').reflectievragen[0],p.reflection1,'',s.nodes.find(n=>n.type==='end').reflectievragen[1],p.reflection2,'','Dit is een vereenvoudigde fictieve simulatie. Persoonlijke standpunten worden niet beoordeeld op politieke voorkeur.'].join('\n');
}
