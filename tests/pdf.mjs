import fs from 'node:fs/promises';import assert from 'node:assert/strict';
import {freshProgress,complete,startSecond,comparisons,finishComparison} from '../js/scenario.js';
import {createPortfolioPdf} from '../js/pdf.js';
import pdf from '../js/vendor/pdf-lib.mjs';
const s=JSON.parse(await fs.readFile(new URL('../data/scenarios.json',import.meta.url)))[0],p=freshProgress(s);
const answers={sources:['bron-1'],choice:'vast',argument:'Ik wil graag gelijke toegang voor iedereen. € 6.000 is beschikbaar.',reflection1:'Ik dacht ook aan de vrijwilligers.',reflection2:'Ik wil de offerte en veiligheid controleren.'};
Object.assign(p,answers);complete(p,s);startSecond(p,s,{confirmed:true,result:{counts:{vast:12,tijdelijk:4,overleg:3,eigen:1}}});
Object.assign(p,answers,{choice:'tijdelijk',argument:'Na het debat vind ik een tijdelijke oplossing met passende begeleiding beter, mits die veilig en toegankelijk is.'});complete(p,s);
for(const row of comparisons(s,p).filter(r=>r.changed))p.explanations[row.key]='Ik luisterde naar de argumenten over het budget.';
p.explanations.final='Ik heb gehoord dat sommige inwoners zo snel mogelijk zelfstandig naar binnen willen. Dat is belangrijk. Mijn voorstel is veranderd na de discussie over de kosten.';assert(finishComparison(p,s));
const bytes=await createPortfolioPdf(s,p,{naam:'Buurthuis'},null);
assert.equal(Buffer.from(bytes).subarray(0,5).toString(),'%PDF-');const doc=await pdf.PDFDocument.load(bytes);assert(doc.getPageCount()>=1);console.log('PASS PDF: '+doc.getPageCount()+' pagina’s, '+bytes.length+' bytes; PDF kan opnieuw worden geopend.');
if(process.env.PDF_SAMPLE)await fs.writeFile(process.env.PDF_SAMPLE,bytes);
// Long student response must paginate, not truncate.
p.explanations.final='Lange reflectie. '.repeat(240);const long=await createPortfolioPdf(s,p,{naam:'Buurthuis'},null);assert((await pdf.PDFDocument.load(long)).getPageCount()>doc.getPageCount());
