import test from 'node:test';import assert from 'node:assert/strict';
import {preferredVoice,speechChunks,loadVoices} from '../assets/audio.mjs';
import {wrapText,fitText} from '../assets/share-card.mjs';
const voice=(name,lang='en-US',extra={})=>({name,lang,voiceURI:name,...extra});
test('automatic voice selection favours quality labels but respects explicit choice',()=>{
 const voices=[voice('Basic','en-US',{default:true}),voice('Natural Français','fr-FR'),voice('Google UK English','en-GB'),voice('English Enhanced','en-US')];
 assert.equal(preferredVoice(voices).name,'English Enhanced');assert.equal(preferredVoice(voices,'Basic').name,'Basic');assert.equal(preferredVoice([]),undefined);
});
test('speech chunks preserve words and bound long passages',()=>{
 const text=('A useful sentence about listening. ').repeat(60).trim(),parts=speechChunks(text);
 assert.ok(parts.length>2);assert.ok(parts.every(p=>p.length<=240));assert.equal(parts.join(' '),text);assert.deepEqual(speechChunks(''),[]);
 assert.ok(speechChunks('x'.repeat(600)).every(p=>p.length<=240));
});
test('voices discovered after page load become available',async()=>{
 const engine=new EventTarget();let voices=[];engine.getVoices=()=>voices;
 const result=loadVoices(engine);voices=[voice('Loaded English')];engine.dispatchEvent(new Event('voiceschanged'));assert.equal((await result)[0].name,'Loaded English');
});
const ctx={font:'',measureText(text){const size=Number(this.font.match(/(\d+)px/)?.[1]||10);return {width:String(text).length*size*.55}}};
test('image layout wraps words and rejects overflow instead of clipping',()=>{
 ctx.font='20px Arial';const lines=wrapText(ctx,'a long phrase '+ 'x'.repeat(70),100);assert.ok(lines.every(l=>ctx.measureText(l).width<=100));
 const layout=fitText(ctx,'A complete paragraph that should remain readable.',800,500);assert.ok(layout.lines.length*layout.lineHeight<=500);
 assert.throws(()=>fitText(ctx,'a '.repeat(1000),100,100),/too much text/);
});
