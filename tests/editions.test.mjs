import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildEditions,buildVideoGroups} from '../assets/editions.mjs';
import {filterBooks} from '../assets/books.mjs';
import {scoreQuiz} from '../assets/core.mjs';
const json=async p=>JSON.parse(await readFile(new URL('../assets/'+p,import.meta.url)));
const [base,content,editions,people]=await Promise.all(['books.json','content.json','founder-books.json','people-videos.json'].map(json));
const {books,lessons}=buildEditions(base,content,editions);
test('deeper editions preserve every old book and its idea IDs and expand the shelf',()=>{
 assert.equal(books.length,76);
 for(const old of base){const entry=books.find(b=>b.id===old.id);assert.equal(entry.lessonId,old.lessonId)}
 const ids=lessons.flatMap(l=>l.ideas.map(i=>i.id));assert.equal(new Set(ids).size,ids.length);
 for(const old of content){const lesson=lessons.find(l=>l.id===old.id);assert.deepEqual(lesson.ideas.slice(0,old.ideas.length),old.ideas)}
 for(const author of ['Jobs','Bezos','Zuckerberg','Musk','Jensen Huang','Dorsey','Altman','Kutcher','Ramsay','Clarkson','Andy Grove','Peter Thiel','Reid Hoffman']){
   assert.ok(filterBooks(books,{category:'Founders & Creators',query:author}).length,author);
 }
 for(const entry of editions){
   const book=books.find(b=>b.id===entry.id);
   const lesson=lessons.find(l=>l.id===book.lessonId);
   assert.ok(lesson.ideas.length>=9);
   assert.equal(scoreQuiz(lesson.quiz,lesson.quiz.map(q=>q.answer)).percent,100);
   assert.ok(lesson.ideas.every(i=>i.title&&i.text&&i.action));
   assert.equal(new URL(book.sourceURL).protocol,'https:');
 }
});
test('every book has a video companion; featured clips and quotes are attributed',()=>{
 const groups=buildVideoGroups(books,people);
 assert.equal(groups.filter(g=>g.kind==='books').length,books.length);
 assert.equal(groups.filter(g=>g.kind==='people').length,13);
 for(const entry of [...editions,...people])assert.ok(entry.clips.length&&entry.clips.every(c=>/^[\w-]{11}$/.test(c.id)&&c.title&&c.channel));
 assert.equal(lessons.flatMap(l=>l.ideas).filter(i=>i.quoteSource&&i.quoteURL).length,4);
});
