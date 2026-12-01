export function preferredVoice(voices,selected=''){
 const exact=voices.find(v=>v.voiceURI===selected);if(exact)return exact;
 const score=v=>{
  if(!/^en([_-]|$)/i.test(v.lang))return -1000;
  let n=0;
  if(/natural|neural|premium|enhanced/i.test(v.name))n+=120;
  if(/google|microsoft|samsung/i.test(v.name))n+=35;
  if(/en[-_]ZA/i.test(v.lang))n+=20;else if(/en[-_]GB/i.test(v.lang))n+=15;else if(/en[-_]US/i.test(v.lang))n+=10;
  if(v.default)n+=4;return n;
 };
 return voices.filter(v=>/^en([_-]|$)/i.test(v.lang)).sort((a,b)=>score(b)-score(a))[0]||voices.find(v=>v.default)||voices[0];
}
export function speechChunks(text,max=240){
 const words=String(text).replace(/\s+/g,' ').trim().split(' '),chunks=[];let part='';
 for(const word of words){if(part&&(part+' '+word).length>max){chunks.push(part);part=''}
  if(word.length>max){if(part){chunks.push(part);part=''}for(let i=0;i<word.length;i+=max)chunks.push(word.slice(i,i+max));continue}
  part+=(part?' ':'')+word;
  if(/[.!?]$/.test(word)&&part.length>100){chunks.push(part);part=''}
 }
 if(part)chunks.push(part);return chunks;
}
export async function loadVoices(engine){
 let voices=engine.getVoices();if(voices.length)return voices;
 return new Promise(resolve=>{let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(timer);engine.removeEventListener('voiceschanged',changed);resolve(engine.getVoices())};const changed=()=>{if(engine.getVoices().length)finish()};const timer=setTimeout(finish,1200);engine.addEventListener('voiceschanged',changed);changed()});
}
