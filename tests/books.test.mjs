import test from 'node:test';
import {filterBooks} from '../assets/books.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const lessons=JSON.parse(await readFile(new URL('../assets/content.json',import.meta.url)));
const books=JSON.parse(await readFile(new URL('../assets/books.json',import.meta.url)));
test('expanded collection has all requested and additional books with valid lesson links',()=>{
 assert.equal(books.length,63);assert.equal(books.filter(b=>b.seed).length,6);
 assert.equal(books.filter(b=>b.group==='robin-sharma').length,6);
 assert.equal(books.filter(b=>b.group==='bestseller-20').length,20);
 for(const id of ['think-grow-rich','good-great','millionaire-mind','diary-ceo'])assert.ok(books.some(b=>b.id===id));
 assert.equal(new Set(books.map(b=>b.id)).size,books.length);assert.equal(new Set(books.map(b=>b.title.toLowerCase())).size,books.length);
 assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);
 for(const b of books){assert.ok(b.author&&b.category&&b.scope&&b.selectionReason);assert.equal(new URL(b.sourceURL).protocol,'https:');const lesson=lessons.find(l=>l.id===b.lessonId);assert.ok(lesson,b.title);assert.ok(lesson.source.startsWith('Book'));assert.equal(lesson.ideas.length,3);assert.equal(lesson.quiz.length,3);assert.ok(lesson.summaryScope);}
});
test('new practical modules have complete scenarios across all six requested topics',()=>{
 for(const topic of ['Leadership','Team Management','Interviews','Salary Negotiation','Entrepreneurship','Sales']){
  const matches=lessons.filter(l=>l.topic===topic);assert.equal(matches.length,2,topic);
  for(const l of matches){assert.equal(l.ideas.length,3);assert.equal(l.quiz.length,3);for(const q of l.quiz){assert.ok(q.question&&q.explanation);assert.equal(new Set(q.options).size,q.options.length);}}
 }
});

test('book search matches authors, titles, topic combinations, punctuation and accents',()=>{
 assert.equal(filterBooks(books,{query:'Robin Sharma'}).length,6);
 assert.deepEqual(filterBooks(books,{query:'diary CEO'}).map(b=>b.id),['diary-ceo']);
 assert.deepEqual(filterBooks(books,{query:'5 AM'}).map(b=>b.id),['five-am-club']);
 assert.deepEqual(filterBooks(books,{query:'hector garcia'}).map(b=>b.id),['ikigai']);
 assert.deepEqual(filterBooks(books,{query:'think-and-grow-rich'}).map(b=>b.id),['think-grow-rich']);
 assert.equal(filterBooks(books,{category:'Leadership & Teams',query:'Robin'}).length,1);
 assert.equal(filterBooks(books,{query:'nonexistent zzzyyy'}).length,0);
 assert.equal(filterBooks(books,{category:'All',query:'  '}).length,63);
 for(const b of books.filter(b=>b.group==='bestseller-20'))assert.equal(new URL(b.bestsellerEvidenceURL).protocol,'https:');
});
