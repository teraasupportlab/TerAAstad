import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {installTeacherShortcut} from '../js/teacher-access.js';
let open=0,blocked=false;
const handlers={};
const target={addEventListener:(name,fn)=>handlers[name]=fn};
installTeacherShortcut(target,()=>open++,()=>blocked);
function event(name,key='',props={}){
  handlers[name]({key,repeat:false,ctrlKey:false,altKey:false,metaKey:false,preventDefault(){},...props});
}
const shift=()=>{event('keydown','Shift');event('keyup','Shift')};
shift();assert.equal(open,1);
event('keydown','Shift');event('keydown','A');event('keyup','A');event('keyup','Shift');assert.equal(open,1);
event('keydown','Control');event('keydown','Shift',{ctrlKey:true});event('keyup','Shift',{ctrlKey:true});assert.equal(open,1);
event('keydown','Shift');event('keydown','Control',{ctrlKey:true});event('keyup','Control');event('keyup','Shift');assert.equal(open,1);
event('keydown','Shift');event('pointerdown');event('keyup','Shift');assert.equal(open,1);
event('keydown','Shift');event('blur');event('keyup','Shift');assert.equal(open,1);
blocked=true;shift();assert.equal(open,1);blocked=false;
const input={closest:()=>true};event('keydown','Shift',{target:input});event('keyup','Shift',{target:input});assert.equal(open,1);
event('keydown','Shift');event('keydown','Shift',{repeat:true});event('keyup','Shift');assert.equal(open,2);
event('keydown','',{code:'ShiftLeft'});event('keyup','',{code:'ShiftLeft'});assert.equal(open,3);
event('keydown','',{code:'ShiftRight'});event('keyup','',{code:'ShiftRight'});assert.equal(open,4);
const app=await fs.readFile(new URL('../js/app.js',import.meta.url),'utf8');
assert(!app.includes('href="docent.html'));
assert(app.includes('Versie 0.8.0'));
for(const name of ['index','journaal','krant','stad','scenario','portfolio','docent','dashboard','handleiding']){
 const html=await fs.readFile(new URL('../'+name+'.html',import.meta.url),'utf8');
 assert(html.includes('js/app.js?v=0.8.0'));
 assert(!html.includes('href="docent.html'));
}
assert(app.includes("if(page==='intro')installTeacherShortcut"));
const scenarios=JSON.parse(await fs.readFile(new URL('../data/scenarios.json',import.meta.url),'utf8'));
assert.equal(scenarios.length,32);
for(const {id} of scenarios)await fs.access(new URL('../powerpoints/'+id+'.pptx',import.meta.url));
console.log('PASS docenttoegang: alleen losse Shift op welkom, geen zichtbare docentlinks; 32 PowerPoints aanwezig.');
