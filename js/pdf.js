import {portfolioText, isDone} from './scenario.js?v=0.8.2';
export async function createPortfolioPdf(s,p,locatie,news){
 if(!isDone(p))throw Error('Rond eerst alle lesfasen af.');
 const {default:pdf}=await import('./vendor/pdf-lib.mjs?v=0.8.2');
 const {PDFDocument,StandardFonts,rgb}=pdf,doc=await PDFDocument.create();
 doc.setTitle('BurgerschAAp — '+s.titel);doc.setSubject('Portfolio TerAAstad');doc.setCreator('BurgerschAAp');
 const regular=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold);
 const W=595.28,H=841.89,M=44,ink=rgb(0.08,0.18,0.20),teal=rgb(0.03,0.37,0.36),muted=rgb(0.32,0.40,0.42),orange=rgb(0.96,0.63,0.25);
 let page,y;
 const supported=new Set(regular.getCharacterSet());
 // Keep Latin text selectable; represent characters outside PDF WinAnsi explicitly.
 const safe=v=>Array.from(String(v).normalize('NFC')).map(c=>c==='\t'?'    ':supported.has(c.codePointAt(0))?c:'[U+'+c.codePointAt(0).toString(16).toUpperCase()+']').join('');
 const newPage=()=>{page=doc.addPage([W,H]);page.drawRectangle({x:0,y:H-65,width:W,height:65,color:teal});page.drawRectangle({x:0,y:H-69,width:W,height:4,color:orange});page.drawText('BURGERSCHAAP  /  TERAASTAD',{x:M,y:H-31,size:15,font:bold,color:rgb(1,1,1)});page.drawText('Persoonlijk portfolio — vóór en na het klassikale debat',{x:M,y:H-49,size:10,font:regular,color:rgb(1,1,1)});y=H-93;};
 const line=async(t,style={})=>{const font=style.bold?bold:regular,size=style.size||11.5,color=style.color||ink,leading=size*1.38;
 const normalized=String(t).normalize('NFC').replaceAll('\t','    ');
 const special=Array.from(normalized).some(c=>!supported.has(c.codePointAt(0)));
 let canvas,ctx;
 if(special&&typeof document!=='undefined'){canvas=document.createElement('canvas');ctx=canvas.getContext('2d');}
 const scale=3,fontCSS=(style.bold?'bold ':'')+(size*scale)+'px Arial, sans-serif';
 if(ctx)ctx.font=fontCSS;
 const str=ctx?normalized:safe(normalized);
 const fits=v=>(ctx?ctx.measureText(v).width/scale:font.widthOfTextAtSize(v,size))<=W-2*M-2;
 let lines=[],buf='';
 for(const word of str.split(' ')){const candidate=buf?buf+' '+word:word;if(fits(candidate)){buf=candidate;continue}if(buf){lines.push(buf);buf=''}if(fits(word)){buf=word;continue}for(const c of word){if(!fits(buf+c)){lines.push(buf);buf=''}buf+=c}}
 if(buf||!lines.length)lines.push(buf);
 for(const l of lines){if(y<60+leading)newPage();if(l){
   if(ctx){
    ctx.font=fontCSS;const width=Math.ceil(ctx.measureText(l).width+scale*2);canvas.width=Math.max(1,width);canvas.height=Math.ceil(size*scale*1.65);
    ctx.font=fontCSS;ctx.textBaseline='alphabetic';ctx.fillStyle='rgb('+[color.red,color.green,color.blue].map(v=>Math.round(v*255)).join(',')+')';ctx.fillText(l,0,size*scale*1.2);
    const pic=await doc.embedPng(canvas.toDataURL('image/png'));page.drawImage(pic,{x:M,y:y-size*.45,width:canvas.width/scale,height:canvas.height/scale});ctx.font=fontCSS;
   }else page.drawText(l,{x:M,y,font,size,color});
 }y-=leading;}
 };
 newPage();const report=portfolioText(s,p,locatie,news);const rows=report.split(/\r?\n/).slice(1);
 if(Array.from(report).some(c=>c!=='\n'&&c!=='\r'&&c!=='\t'&&!supported.has(c.codePointAt(0))))await doc.attach(new TextEncoder().encode(report),'Portfolio-tekst-UTF8.txt',{mimeType:'text/plain',description:'Oorspronkelijke tekst met alle Unicode-tekens'});
 const headings=new Set(['LEERDOELEN','NIEUWS','RONDE 1 — VOOR DE LES','KLASSIKALE LES, DEBAT EN REFERENDUM','RONDE 2 — NA DE LES','VERGELIJKING VAN BEIDE INVULLINGEN','MIJN EINDREFLECTIE']);
 for(let i=0;i<rows.length;i++){const text=rows[i];if(i===0){await line(text,{bold:true,size:19,color:teal});y-=5}else if(!text){y-=6}else if(headings.has(text)){if(y<110)newPage();y-=7;await line(text,{bold:true,size:12.5,color:teal});y-=3}else if(text.startsWith('Verschil:')||text.startsWith('Mijn verklaring:'))await line(text,{bold:true,color:teal});else await line(text);}
 const pages=doc.getPages();pages.forEach((p,i)=>{p.drawLine({start:{x:M,y:43},end:{x:W-M,y:43},thickness:0.7,color:teal});p.drawText('BurgerschAAp • fictieve onderwijsopdracht',{x:M,y:28,size:9,font:regular,color:muted});p.drawText((i+1)+' / '+pages.length,{x:W-M-34,y:28,size:9,font:regular,color:muted})});
 return doc.save();
}

// Collect the complete existing individual reports without changing their content.
// A partial bundle never advances the lesson route; only an individual download does.
export async function createBundlePdf(state,scenarios,locaties,{onProgress=()=>{}}={}){
 const {cityProgress}=await import('./city-progress.js?v=0.8.2'),summary=cityProgress(state,scenarios);
 if(!summary.count)throw Error('Er zijn nog geen afgeronde dilemma’s met een bewijsstuk.');
 const {default:pdf}=await import('./vendor/pdf-lib.mjs?v=0.8.2');
 const {PDFDocument,StandardFonts,rgb}=pdf,doc=await PDFDocument.create();
 const title=summary.finished?'Eindportfolio':'Tussenportfolio';
 doc.setTitle('BurgerschAAp — '+title);doc.setSubject('Verzamelde bewijsstukken TerAAstad');doc.setCreator('BurgerschAAp');
 const regular=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold);
 const W=595.28,H=841.89,M=44,teal=rgb(.03,.37,.36),ink=rgb(.08,.18,.20),muted=rgb(.32,.40,.42),pale=rgb(.90,.95,.93),orange=rgb(.96,.63,.25),white=rgb(1,1,1);
 function header(page,label){page.drawRectangle({x:0,y:H-65,width:W,height:65,color:teal});page.drawRectangle({x:0,y:H-69,width:W,height:4,color:orange});page.drawText('BURGERSCHAAP  /  TERAASTAD',{x:M,y:H-31,size:15,font:bold,color:white});page.drawText(label,{x:M,y:H-49,size:10,font:regular,color:white})}
 function text(page,value,x,y,size=12,font=regular,color=ink){page.drawText(value,{x,y,size,font,color})}
 function wrap(value,font,size,max){let cur='',out=[];for(const word of String(value).split(' ')){const line=cur?cur+' '+word:word;if(font.widthOfTextAtSize(line,size)>max&&cur){out.push(cur);cur=word}else cur=line}if(cur)out.push(cur);return out}
 function right(page,value,y,size=11,font=regular,color=ink){text(page,value,W-M-font.widthOfTextAtSize(value,size),y,size,font,color)}
 const cover=doc.addPage([W,H]);header(cover,title+' — persoonlijk burgerschap');
 text(cover,title,M,H-117,30,bold,teal);text(cover,'Mijn bewijsstukken uit TerAAstad',M,H-147,14,regular,muted);
 text(cover,summary.count+' / '+summary.total,M,H-216,43,bold,teal);text(cover,'dilemma’s afgerond',M,H-239,13,regular,ink);
 let y=H-290;
 for(const g of summary.groups){text(cover,g.name,M,y,13,bold);right(cover,g.count+' / '+g.total,y,12,bold);cover.drawRectangle({x:M,y:y-21,width:W-2*M,height:9,color:pale});cover.drawRectangle({x:M,y:y-21,width:(W-2*M)*g.count/g.total,height:9,color:teal});y-=60}
 y-=10;text(cover,'Wat staat in dit document?',M,y,15,bold,teal);y-=24;
 for(const line of wrap('Elk bewijsstuk bevat je leerdoelen, de eerste en tweede invulling, de klassikale les en (indien ingevoerd) referendumuitslag, de vergelijking en je eindreflectie.',regular,12,W-2*M)){text(cover,line,M,y);y-=18}
 y-=12;for(const line of wrap(summary.finished?'Alle 32 dilemma’s zijn opgenomen. Lever dit persoonlijke eindportfolio in bij je docent. Dit document is geen officieel diploma of beoordeling.':'Dit is een tussenstand: uitsluitend reeds afgeronde en vrijgegeven dilemma’s zijn opgenomen. Je werkt verder volgens de vrijgave van je docent.',regular,11,W-2*M)){text(cover,line,M,y,11,regular,muted);y-=16}
 // Reserve fixed-size contents pages, then calculate exact global start pages.
 const tocPages=Array.from({length:Math.ceil(summary.count/16)},()=>doc.addPage([W,H]));
 let entries=[],reports=[];
 for(const r of summary.completed){
  onProgress(entries.length,summary.count);
  const loc=locaties.find(l=>l.id===r.s.locatieId);if(!loc)throw Error('Locatie ontbreekt bij '+r.s.titel);
  const bytes=await createPortfolioPdf(r.s,r.record,loc,state.news),part=await PDFDocument.load(bytes);
  const start=doc.getPageCount()+1,copy=await doc.copyPages(part,part.getPageIndices());copy.forEach(page=>doc.addPage(page));
  entries.push({title:r.s.titel,number:r.number,period:r.period,dimension:r.s.dimensie,start,end:doc.getPageCount()});
  reports.push('DILEMMA '+r.number+'\n'+portfolioText(r.s,r.record,loc,state.news));
 }
 onProgress(summary.count,summary.count);
 tocPages.forEach((page,i)=>{header(page,'Inhoudsopgave');text(page,'Bewijsstukken',M,H-108,23,bold,teal);right(page,'Pagina '+(i+1)+' van '+tocPages.length,H-108,10,regular,muted);let yy=H-148;
  for(const entry of entries.slice(i*16,(i+1)*16)){
   const titleLines=wrap(String(entry.number).padStart(2,'0')+' · '+entry.title,bold,11.5,W-2*M-70);
   text(page,titleLines[0],M,yy,11.5,bold);right(page,String(entry.start),yy,11,bold,teal);
   for(const rest of titleLines.slice(1)){yy-=13;text(page,rest,M,yy,11.5,bold)}
   text(page,'Periode '+entry.period+' · '+entry.dimension,M,yy-13,9,regular,muted);page.drawLine({start:{x:M,y:yy-20},end:{x:W-M,y:yy-20},thickness:.45,color:pale});yy-=38;
  }
 });
 // The individual PDFs already include their original text/section footers. Add
 // a global number to the header; the contents table refers to that number.
 const pages=doc.getPages();pages.forEach((page,i)=>{
  if(i<1+tocPages.length){page.drawLine({start:{x:M,y:43},end:{x:W-M,y:43},thickness:.7,color:teal});text(page,'BurgerschAAp • fictieve onderwijsopdracht',M,28,9,regular,muted);right(page,(i+1)+' / '+pages.length,28,9,regular,muted)}
  else right(page,'Verzamelpagina '+(i+1)+' / '+pages.length,H-49,9,regular,white);
 });
 // Keep every student's original UTF-8 response in one attachment as well,
 // including characters rendered as a canvas image in individual PDFs.
 await doc.attach(new TextEncoder().encode(reports.join('\n\n'+'='.repeat(64)+'\n\n')),'BurgerschAAp-portfolio-tekst-UTF8.txt',{mimeType:'text/plain',description:'Oorspronkelijke tekst van alle opgenomen bewijsstukken'});
 return doc.save();
}
