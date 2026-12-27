import {portfolioText, isDone} from './scenario.js?v=0.6.0';
export async function createPortfolioPdf(s,p,locatie,news){
 if(!isDone(p))throw Error('Rond eerst alle lesfasen af.');
 const {default:pdf}=await import('./vendor/pdf-lib.mjs?v=0.6.0');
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
