import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const lessons=JSON.parse(await readFile(new URL('../assets/content.json',import.meta.url)));
const books=JSON.parse(await readFile(new URL('../assets/books.json',import.meta.url)));
test('reference collection has three seeds and thirty distinct related books with live lesson links',()=>{
 assert.equal(books.length,33);assert.equal(books.filter(b=>b.seed).length,3);assert.equal(books.filter(b=>!b.seed).length,30);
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
