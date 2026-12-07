export const VERSION=1;
export const sections=['saves','reads','attempts','notes','collections','drafts','preferences','follows','videos','reviews','reading','challenges','mastery'];
export function emptyState(){return Object.fromEntries(sections.map(k=>[k,{}]));}
export function mergeState(a={},b={}){
 const out=emptyState();
 for(const section of sections)for(const state of [a,b])for(const [key,value] of Object.entries(state[section]||{})){
  if(['__proto__','constructor','prototype'].includes(key)||!value||typeof value!=='object'||!Number.isFinite(value.updatedAt))continue;
  const old=out[section][key];
  if(!old||value.updatedAt>old.updatedAt||(value.updatedAt===old.updatedAt&&JSON.stringify(value)>JSON.stringify(old)))out[section][key]=value;
 }
 return out;
}
export function localDay(date=new Date()){return [String(date.getFullYear()).padStart(4,'0'),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
export function dayOffset(day,offset){const date=new Date(day+'T12:00:00Z');date.setUTCDate(date.getUTCDate()+offset);return date.toISOString().slice(0,10);}
export function streak(reads,today=localDay()){
 const days=new Set(Object.values(reads).filter(r=>!r.deleted).map(r=>r.day));let cursor=days.has(today)?today:dayOffset(today,-1),count=0;
 while(days.has(cursor)){count++;cursor=dayOffset(cursor,-1);}return count;
}
export function scoreQuiz(questions,answers){
 if(questions.length!==answers.length||answers.some((a,i)=>!Number.isInteger(a)||a<0||a>=questions[i].options.length))throw new Error('Answer every question before submitting.');
 const correct=questions.reduce((n,q,i)=>n+(q.answer===answers[i]?1:0),0);
 return {correct,total:questions.length,percent:Math.round(100*correct/questions.length)};
}
export function rankLessons(lessons,state,mode='recommended'){
 const interests=state.preferences.interests?.value||[];
 const score=l=>interests.includes(l.topic)*10+l.ideas.reduce((n,idea)=>n+(state.saves[idea.id]?.value?3:0)-(state.reads[idea.id]?2:0),0);
 return [...lessons].sort((a,b)=>mode==='az'?a.title.localeCompare(b.title):mode==='quick'?a.ideas.length-b.ideas.length:score(b)-score(a));
}
export function safeURL(value){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}}
export function validateState(value){
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Invalid learning data.');
 const result=emptyState();
 for(const section of sections){const records=value[section]||{};if(typeof records!=='object'||Array.isArray(records)||Object.keys(records).length>10000)throw new Error('Invalid learning records.');
  for(const [id,record] of Object.entries(records)){
   if(['__proto__','constructor','prototype'].includes(id)||!/^[a-zA-Z0-9_:.-]{1,160}$/.test(id)||!record||Array.isArray(record)||typeof record!=='object'||!Number.isFinite(record.updatedAt)||record.updatedAt<0||record.updatedAt>Date.now()+300000||JSON.stringify(record).length>40000)throw new Error('Invalid learning record.');
   Object.defineProperty(result[section],id,{value:record,enumerable:true,writable:true,configurable:true});
  }
 }
 return result;
}

// Saved ideas enter review immediately, then return after the selected interval.
export function dueIdeas(ids,reviews={},today=localDay()){
 return [...new Set(ids)].filter(id=>!reviews[id]?.due||reviews[id].deleted||reviews[id].due<=today)
  .sort((a,b)=>(reviews[a]?.due||'').localeCompare(reviews[b]?.due||''));
}
export function scheduleReview(previous={},rating,today=localDay()){
 if(!['again','good','easy'].includes(rating))throw new Error('Choose a review rating.');
 const old=Number.isInteger(previous.interval)&&previous.interval>0?previous.interval:0;
 const interval=rating==='again'?1:rating==='easy'?Math.min(60,Math.max(7,old*3)):Math.min(60,Math.max(3,old*2));
 return {interval,due:dayOffset(today,interval),day:today,rating,count:(Number.isInteger(previous.count)?previous.count:0)+1};
}
