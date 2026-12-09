import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildDailyBooks} from '../assets/daily-library.mjs';
test('daily shelf keeps originals, links cards, retains in-player clip metadata and avoids duplicate title/author',()=>{
 const base=[{id:'first',title:'Café Ideas',author:'Someone',lessonId:'old'}];
 const book={id:'next',title:'Useful Ideas',author:'Else',lessonId:'today',clips:[{id:'abcdefghijk',title:'Lecture',channel:'Publisher'}]};
 const result=buildDailyBooks(base,[
  {id:'bad',book:{...book,id:'old-copy',title:'Cafe Ideas',author:'Someone',lessonId:'bad'}},
  {id:'bad-ref',book:{...book,id:'bad-ref'}},
  {id:'today',book,publishedOn:'2026-12-10'},
  {id:'again',book:{...book,id:'another-id',lessonId:'again'}}
 ]);
 assert.deepEqual(result.map(b=>b.id),['next','first']);
 assert.equal(result[0].lessonId,'today');
 assert.equal(result[0].clips[0].id,'abcdefghijk');
 assert.equal(result[0].publishedOn,'2026-12-10');
 assert.deepEqual(base,[{id:'first',title:'Café Ideas',author:'Someone',lessonId:'old'}]);
});

