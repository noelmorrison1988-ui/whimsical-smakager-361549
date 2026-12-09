import {tracks} from './learning-tracks.mjs';

export const DAILY_FEED_ROOT = 'https://raw.githubusercontent.com/noelmorrison1988-ui/whimsical-smakager-361549/edge-daily-content/feed/';
export const DAILY_FEED_SEED = '/assets/daily-feed-seed.json';
const FIRST_MONTH = '2026-12';
const MAX_DOC_CHARS = 600_000;
const CACHE_PREFIX = 'edge:daily-feed:v1:';
const BY_TRACK = new Map(tracks.map(track=>[track.id,track]));

const clean = (value,max) => typeof value==='string' && value.trim().length>0 &&
  value.length<=max && !/[\u0000-\u001f\u007f-\u009f]/u.test(value) ? value.trim() : '';
const cleanId = value => typeof value==='string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length<=50 ? value : '';
const normalizeKey = value => value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function link(value) {
  if(!clean(value,500))return '';
  try {
    const u=new URL(value);
    return u.protocol==='https:' && !u.username && !u.password && u.port==='' &&
      u.hostname.includes('.') && !/^(?:\d+\.){3}\d+$/.test(u.hostname) ? u.href : '';
  } catch { return ''; }
}
export function southAfricanDay(now = new Date()) {
  return new Date(new Date(now).getTime()+2*60*60*1000).toISOString().slice(0,10);
}
export function dailyFeedMonths(day) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day) || day.slice(0,7)<FIRST_MONTH)return [];
  const [year,month] = day.split('-').map(Number);
  let y=year, m=month;
  const out=[];
  while (y>2026 || (y===2026 && m>=12)) {
    out.push(y+'-'+String(m).padStart(2,'0'));
    if(--m===0){m=12;y--;}
  }
  return out;
}
const dayInMonth = (value,month) => typeof value==='string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) && value.startsWith(month+'-') &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;

function readBook(raw, clip, lessonId) {
  if (!raw || typeof raw!=='object' || Array.isArray(raw)) return null;
  const id=cleanId(raw.id), title=clean(raw.title,180), author=clean(raw.author,160),
    category=clean(raw.category,75), sourceURL=link(raw.sourceURL);
  if(!id || !title || !author || !category || !sourceURL)return null;
  const clipId=clip?.id, clipTitle=clean(clip?.title,160), channel=clean(clip?.channel,100);
  const clips=typeof clipId==='string' && /^[A-Za-z0-9_-]{11}$/.test(clipId) && clipTitle && channel ?
    [{id:clipId,title:clipTitle,channel}] : [];
  return {id,title,author,category,sourceURL,lessonId,clips,
    selectionReason:'Daily Edge Book Shelf selection',
    scope:'Original insights and practical exercises inspired by this book. Not a full summary.'};
}
export function readDailyScenario(raw,lesson){
  if(!raw || !['business','decisions'].includes(lesson.track))return null;
  const brief=clean(raw.brief,500),question=clean(raw.question,220),lessonPoint=clean(raw.lesson,400);
  const evidence=Array.isArray(raw.evidence)&&raw.evidence.length===2?raw.evidence.map(e=>clean(e,350)):[];
  if(!brief||!question||!lessonPoint||evidence.length!==2||evidence.some(e=>!e)||!Array.isArray(raw.plays)||raw.plays.length!==3)return null;
  const plays=[];
  for(const row of raw.plays){
    if(!Array.isArray(row)||row.length!==5)return null;
    const [first,lens,interim,nextQuestion]=[clean(row[0],125),clean(row[1],35),clean(row[2],400),clean(row[3],220)];
    if(!first||!lens||!interim||!nextQuestion||!Array.isArray(row[4])||row[4].length!==2)return null;
    const outcomes=[];
    for(const pair of row[4]){
      if(!Array.isArray(pair)||pair.length!==2)return null;
      const second=clean(pair[0],125),outcome=clean(pair[1],450);
      if(!second||!outcome)return null;
      outcomes.push([second,outcome]);
    }
    if(outcomes[0][0]===outcomes[1][0]||outcomes[0][1]===outcomes[1][1])return null;
    plays.push([first,lens,interim,nextQuestion,outcomes]);
  }
  if(new Set(plays.map(p=>normalizeKey(p[0]))).size!==3||new Set(plays.map(p=>normalizeKey(p[3]))).size!==3)return null;
  const result=lesson.track==='business'?clean(raw.result,500):'';
  return {id:lesson.id,track:lesson.track,title:lesson.title,brief,evidence,question,plays,lesson:lessonPoint,
    era:result?'Real business case · simulated choices':'Fictional practice scenario',
    ...(result?{result,source:lesson.sourceURL}:{})};
}
function readLesson(input,date) {
  if(!input || typeof input!=='object' || Array.isArray(input))return null;
  const info=BY_TRACK.get(input.track),slug=cleanId(input.slug),title=clean(input.title,145),
    subtitle=clean(input.subtitle,230),source=clean(input.source,160),sourceURL=link(input.sourceURL);
  if(!info||!slug||!title||!subtitle||!source||!sourceURL)return null;
  const id='daily-'+date+'-'+info.id+'-'+slug;
  if(!Array.isArray(input.ideas)||input.ideas.length<2||input.ideas.length>4||
     !Array.isArray(input.quiz)||input.quiz.length<2||input.quiz.length>4)return null;
  const ideas=[];
  for(const [i,row] of input.ideas.entries()){
    const ideaTitle=clean(row?.title,105),text=clean(row?.text,700),action=clean(row?.action,280);
    if(!ideaTitle||!text||!action)return null;
    ideas.push({id:id+'-'+(i+1),title:ideaTitle,text,action});
  }
  if(new Set(ideas.map(idea=>normalizeKey(idea.title))).size!==ideas.length)return null;
  const quiz=[];
  for(const q of input.quiz){
    const question=clean(q?.question,285),explanation=clean(q?.explanation,450);
    if(!question||!explanation||!Array.isArray(q.options)||q.options.length<2||
       q.options.length>4||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length)return null;
    const options=q.options.map(option=>clean(option,205));
    if(options.some(v=>!v)||new Set(options.map(normalizeKey)).size!==options.length)return null;
    quiz.push({question,options,answer:q.answer,explanation});
  }
  const book=readBook(input.book,input.clip,id);
  const scenario=readDailyScenario(input.scenario,{id,title,sourceURL,track:info.id});
  const historicalDate=info.id==='history'&&typeof input.historicalDate==='string'&&input.historicalDate<=date&&dayInMonth(input.historicalDate,input.historicalDate.slice(0,7))?input.historicalDate:'';
  return {id,title,subtitle,source,sourceURL,track:info.id,topic:info.topic,style:Number(info.code),
    symbol:info.icon,minutes:Math.max(2,ideas.length),ideas,quiz,publishedOn:date,
    ...(info.id==='health'?{summaryScope:'General education only, not individual medical advice.'}:{}),
    ...(book?{bookId:book.id,book}: {}),...(scenario?{scenario}:{}),...(historicalDate?{historicalDate}:{})};
}

/** Returns only complete, valid, distinct daily editions, newest first. */
export function parseDailyFeed(doc,month,today){
  if(!doc||doc.version!==1||!Array.isArray(doc.editions)||doc.editions.length>31)return [];
  const counts=new Map();
  for(const item of doc.editions){if(dayInMonth(item?.date,month))counts.set(item.date,(counts.get(item.date)||0)+1);}
  const out=[];
  for(const edition of doc.editions){
    const date=edition?.date;
    if(counts.get(date)!==1 || date>today || !Array.isArray(edition.lessons) || edition.lessons.length!==BY_TRACK.size)continue;
    const materialized=edition.lessons.map(entry=>readLesson(entry,date));
    if(materialized.some(item=>!item)||new Set(materialized.map(item=>item.track)).size!==BY_TRACK.size)continue;
    out.push(...materialized);
  }
  return out.sort((a,b)=>b.publishedOn.localeCompare(a.publishedOn));
}
function decode(raw) {
  if(typeof raw!=='string'||raw.length>MAX_DOC_CHARS)return null;
  try{return JSON.parse(raw);}catch{return null;}
}
async function fetchDoc(fetcher,url,signal,external) {
  const res=await fetcher(url,{signal,credentials:'omit',referrerPolicy:'no-referrer',
    ...(external?{mode:'cors',cache:'no-cache',redirect:'error'}:{mode:'same-origin'})});
  if(!res.ok)return null;
  const size=Number(res.headers?.get?.('content-length')||0);
  if(size>MAX_DOC_CHARS)return null;
  if(!res.body?.getReader)return decode(await res.text());
  const reader=res.body.getReader(),decoder=new TextDecoder();
  let raw='',bytes=0;
  while(true){
    const {done,value}=await reader.read();if(done)break;
    bytes+=value.byteLength;
    if(bytes>MAX_DOC_CHARS){await reader.cancel().catch(()=>{});return null;}
    raw+=decoder.decode(value,{stream:true});
  }
  return decode(raw+decoder.decode());
}
const toIndex = lessons => new Map(lessons.map(x=>[x.id,x]));
function preserveEditions(newer,older) {
  if(!newer.length)return older;
  const days=new Set(newer.map(item=>item.publishedOn));
  return [...newer,...older.filter(item=>!days.has(item.publishedOn))];
}
function cacheGet(storage,month) {
  try{return decode(storage?.getItem(CACHE_PREFIX+month));}catch{return null;}
}
function cachePut(storage,month,doc,previous,today) {
  try{
    if(!storage)return;
    const good=new Set(parseDailyFeed(doc,month,today).map(item=>item.publishedOn));
    const oldGood=new Set(parseDailyFeed(previous,month,today).map(item=>item.publishedOn));
    const editions=[...doc.editions.filter(item=>good.has(item?.date)),
      ...(previous?.editions||[]).filter(item=>oldGood.has(item?.date)&&!good.has(item.date))];
    const raw=JSON.stringify({version:1,editions});
    if(raw.length<=MAX_DOC_CHARS)storage.setItem(CACHE_PREFIX+month,raw);
  }catch{/* cache quota is not a library error */}
}

/** Load all dated lessons available on this device or in the live monthly archives. */
export async function loadDailyLessons({now=new Date(),fetcher=globalThis.fetch,storage,timeoutMs=1900}={}) {
  if(storage===undefined){try{storage=globalThis.localStorage;}catch{storage=null;}}
  const today=southAfricanDay(now),months=dailyFeedMonths(today);
  if(!months.length)return [];
  const controller=new AbortController(), archive=new Map(),queue=[];
  for(const [i,month] of months.entries()){
    const cached=cacheGet(storage,month), cachedLessons=parseDailyFeed(cached,month,today);
    archive.set(month,cachedLessons);
    if(i<2||!cachedLessons.length)queue.push({month,cached});
  }
  if(typeof fetcher==='function'){
    const seed=fetchDoc(fetcher,DAILY_FEED_SEED,controller.signal,false).then(doc=>{
      if(!controller.signal.aborted)archive.set(FIRST_MONTH,preserveEditions(archive.get(FIRST_MONTH)||[],parseDailyFeed(doc,FIRST_MONTH,today)));
    }).catch(()=>{});
    const worker=async()=>{
      while(queue.length && !controller.signal.aborted){
        const {month,cached}=queue.shift();
        try{
          const doc=await fetchDoc(fetcher,DAILY_FEED_ROOT+month+'.json',controller.signal,true);
          if(controller.signal.aborted)break;
          const items=parseDailyFeed(doc,month,today);
          if(items.length){archive.set(month,preserveEditions(items,archive.get(month)));cachePut(storage,month,doc,cached,today);}
        }catch{/* fall back to independently validated cache/seed */}
      }
    };
    let timer;
    const budget=new Promise(resolve=>{timer=setTimeout(()=>{controller.abort();resolve();},timeoutMs);});
    try{await Promise.race([budget,Promise.allSettled([seed,...Array.from({length:5},worker)])]);}
    finally{clearTimeout(timer);controller.abort();}
  }
  return [...toIndex(months.flatMap(month=>archive.get(month))).values()].sort((a,b)=>b.publishedOn.localeCompare(a.publishedOn));
}

/** Add metadata without overwriting an existing shelf title or repeating title/author. */
export function dailyBooks(lessons,existing=[]){
  const knownIds=new Set(existing.map(x=>x.id)), knownTitles=new Set(existing.map(x=>normalizeKey(x.title+'\n'+x.author)));
  return lessons.map(lesson=>lesson.book).filter(book=>{
    if(!book)return false;
    const key=normalizeKey(book.title+'\n'+book.author);
    if(knownIds.has(book.id)||knownTitles.has(key))return false;
    knownIds.add(book.id);knownTitles.add(key);return true;
  });
}
