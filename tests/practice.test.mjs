import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {emptyState,mergeState,validateState,dayOffset,localDay} from '../assets/core.mjs';
import {careerSprint,pathProgress,challenges,forDay,readingStatus} from '../assets/practice.mjs';
const lessons=JSON.parse(await readFile(new URL('../assets/content.json',import.meta.url)));
test('daily challenges rotate across date boundaries and link to real lessons',()=>{
 const day='2026-12-31';
 assert.equal(new Set(Array.from({length:7},(_,i)=>forDay(dayOffset(day,i)).title)).size,7);
 assert.equal(forDay(dayOffset(day,7)),forDay(day));
 for(const entry of challenges)assert.ok(lessons.some(lesson=>lesson.id===entry.lesson));
 assert.match(localDay(),/^\d{4}-\d{2}-\d{2}$/);
});
test('career sprint progresses only when all cards are read and the quiz passes',()=>{
 const state=emptyState();
 const first=pathProgress(careerSprint,lessons,state).next.lesson;
 assert.equal(first.id,'interview-evidence');
 assert.equal(pathProgress(careerSprint,lessons,state).steps.length,4);
 first.ideas.forEach(i=>state.reads[i.id]={updatedAt:1});
 state.attempts.low={lesson:first.id,percent:33,updatedAt:1};
 assert.equal(pathProgress(careerSprint,lessons,state).completed,0);
 state.attempts.pass={lesson:first.id,percent:67,updatedAt:2};
 const progress=pathProgress(careerSprint,lessons,state);
 assert.equal(progress.completed,1);
 assert.equal(progress.next.lesson.id,'interview-fit');
 assert.equal(pathProgress(careerSprint,[],state).completed,0);
});
test('private reading and challenge state survives merge and backup validation',()=>{
 const original={reading:{book:{value:'reading',updatedAt:1}},challenges:{'2026-12-31':{value:true,updatedAt:1}}};
 const updated={reading:{book:{value:'finished',updatedAt:2}}};
 const result=validateState(mergeState(original,updated));
 assert.equal(readingStatus(result.reading,'book'),'finished');
 assert.equal(readingStatus(result.reading,'missing'),'untracked');
 assert.equal(result.challenges['2026-12-31'].value,true);
});
