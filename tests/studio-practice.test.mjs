import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import {buildEditions} from '../assets/editions.mjs';
import {buildStudio} from '../assets/studio-practice.mjs';
import {mergeState,validateState,scoreQuiz} from '../assets/core.mjs';
import {glyphHTML,identities} from '../assets/catalog-glyphs.mjs';
const load=async file=>JSON.parse(await readFile(new URL('../assets/'+file,import.meta.url)));
const [catalog,content,editions,people,data]=await Promise.all(['books.json','content.json','founder-books.json','people-videos.json','studio-practice.json'].map(load));
const {books,lessons}=buildEditions(catalog,content,editions);
const expanded=buildStudio(lessons,books,people,data);
test('all 76 books retain original study IDs and add two original cases/questions',()=>{
 assert.equal(books.length,76);
 for(const b of books){
  const old=lessons.find(l=>l.id===b.lessonId);
  const n=expanded.find(l=>l.id===b.lessonId);
  assert.deepEqual(n.ideas.slice(0,old.ideas.length),old.ideas);
  assert.deepEqual(n.quiz.slice(0,old.quiz.length),old.quiz);
  assert.equal(n.ideas.length,old.ideas.length+2);
  assert.equal(n.quiz.length,old.quiz.length+2);
 }
});
test('13 people have standalone decks and quizzes with unique IDs and coherent concepts',()=>{
 assert.equal(people.length,13);
 const ids=expanded.flatMap(l=>l.ideas.map(i=>i.id));
 assert.equal(new Set(ids).size,ids.length);
 for(const p of people){
  const lesson=expanded.find(l=>l.id==='person-'+p.id);
  assert.equal(lesson.ideas.length,3);
  assert.equal(lesson.quiz.length,2);
  assert.equal(scoreQuiz(lesson.quiz,lesson.quiz.map(q=>q.answer)).percent,100);
 }
 for(const l of expanded)for(const q of l.quiz)assert.equal(new Set(q.options).size,q.options.length);
});
test('catalog glyphs escape names and mastery survives validation and sync merge',()=>{
 assert.match(glyphHTML('Jensen Huang','person'),/>JH</);
 assert.match(glyphHTML('A book','book'),/aria-hidden="true"/);
 assert.ok(!glyphHTML('<img src=x>', 'person').includes('<img'));
 assert.deepEqual(identities('Alison Wood Brooks and David Allen'),['Alison Wood Brooks','David Allen']);
 const merged=validateState(mergeState({mastery:{a:{value:'again',updatedAt:1}}},{mastery:{a:{value:'known',updatedAt:2}}}));
 assert.equal(merged.mastery.a.value,'known');
});
