import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {parseDailyFeed, loadDailyLessons, dailyBooks, dailyFeedMonths, southAfricanDay} from '../assets/daily-feed.mjs';

const seed=JSON.parse(await readFile(new URL('../assets/daily-feed-seed.json',import.meta.url),'utf8'));
const day='2026-12-09';
const envelope=(date)=>({version:1,editions:[{date,lessons:structuredClone(seed.editions[0].lessons)}]});
const storage=()=>{const entries=new Map();return {getItem:key=>entries.get(key),setItem:(key,value)=>entries.set(key,value)}};
const json=value=>new Response(JSON.stringify(value),{status:200});
test('first published edition adds five source-linked native lessons and no future items',()=>{
 const items=parseDailyFeed(seed,'2026-12',day);
 assert.equal(items.length,5);
 assert.equal(new Set(items.map(x=>x.track)).size,5);
 assert.equal(new Set(items.flatMap(x=>x.ideas.map(i=>i.id))).size,10);
 assert.ok(items.every(x=>x.ideas.length===2&&x.quiz.length===2&&x.sourceURL.startsWith('https://')));
 assert.deepEqual(parseDailyFeed(seed,'2026-12','2026-12-08'),[]);
 assert.deepEqual(parseDailyFeed(seed,'2027-12',day),[]);
 assert.deepEqual(parseDailyFeed(envelope('2027-02-29'),'2027-02','2027-03-01'),[]);
});
test('partial, duplicated and malformed dates or lessons do not publish',()=>{
 const dupe=structuredClone(seed);
 dupe.editions.push(structuredClone(dupe.editions[0]));
 assert.equal(parseDailyFeed(dupe,'2026-12',day).length,0);
 const partial=structuredClone(seed);
 partial.editions[0].lessons.pop();
 assert.equal(parseDailyFeed(partial,'2026-12',day).length,0);
 const bad=structuredClone(seed);
 bad.editions[0].lessons[0].quiz[0].answer=4;
 assert.equal(parseDailyFeed(bad,'2026-12',day).length,0);
 bad.editions[0].lessons[0].quiz[0].answer=0;
 bad.editions[0].lessons[0].sourceURL='javascript:alert(1)';
 assert.equal(parseDailyFeed(bad,'2026-12',day).length,0);
});
test('verified metadata has a native Shelf/Video shape; malformed optional metadata is ignored',()=>{
 const doc=structuredClone(seed);
 const l=doc.editions[0].lessons[0];
 l.book={id:'a-new-book',title:'A New Book',author:'Its Author',category:'Learning',sourceURL:'https://publisher.example/books/a-new-book'};
 l.clip={id:'UF8uR6Z6KLc',title:'A related lecture',channel:'University'};
 let items=parseDailyFeed(doc,'2026-12',day);
 assert.equal(dailyBooks(items)[0].clips.length,1);
 assert.equal(dailyBooks(items)[0].lessonId,items[0].id);
 assert.equal(dailyBooks(items,[{id:'old-id',title:'A new book!',author:'Its Author'}]).length,0);
 l.clip.id='x';
 items=parseDailyFeed(doc,'2026-12',day);
 assert.equal(dailyBooks(items)[0].clips.length,0);
 l.book.sourceURL='http://insecure.example';
 items=parseDailyFeed(doc,'2026-12',day);
 assert.equal(items.length,5);
 assert.equal(dailyBooks(items).length,0);
});
test('South African midnight changes the edition and monthly archive extends without a rolling cutoff',()=>{
 assert.equal(southAfricanDay('2026-12-09T21:59:59Z'),'2026-12-09');
 assert.equal(southAfricanDay('2026-12-09T22:00:00Z'),'2026-12-10');
 assert.deepEqual(dailyFeedMonths('2027-03-01'),['2027-03','2027-02','2027-01','2026-12']);
});
test('archives add to the library and stay available from cache even when the origin truncates a month',async()=>{
 let failed=false;
 const mem=storage();
 const loader = url => {
   if (url.startsWith('/'))return json(seed);
   if(failed) return new Response('',{status:503});
   if(url.endsWith('2027-02.json'))return json(envelope('2027-02-01'));
   if(url.endsWith('2027-01.json'))return json(envelope('2027-01-01'));
   if(url.endsWith('2026-12.json'))return json(envelope('2026-12-10'));
   return new Response('',{status:404});
 };
 const opts={now:'2027-02-03T09:00:00Z',fetcher:loader,storage:mem};
 assert.equal((await loadDailyLessons(opts)).length,20);
 failed=true;
 assert.equal((await loadDailyLessons(opts)).length,20);
});
test('a stalled fetch is bounded and does not delay the bundled seed beyond the limit',async()=>{
 const plans=await loadDailyLessons({now:'2026-12-09T15:00:00Z',storage:storage(),timeoutMs:24,
   fetcher:url=>url.startsWith('/')?Promise.resolve(json(seed)):new Promise(()=>{})});
 assert.equal(plans.length,5);
});

test('daily edition can supply branching play and a historical date before 1970',async()=>{
 const fs=await import('node:fs/promises');
 const doc=JSON.parse(await fs.readFile(new URL('../assets/daily-feed-seed.json',import.meta.url),'utf8'));
 const {parseDailyFeed}=await import('../assets/daily-feed.mjs');
 const lessons=parseDailyFeed(doc,'2026-12','2026-12-09');
 assert.equal(lessons.find(l=>l.track==='history').historicalDate,'1955-06-26');
 assert.equal(lessons.filter(l=>l.scenario?.plays.length===3).length,2);
});
