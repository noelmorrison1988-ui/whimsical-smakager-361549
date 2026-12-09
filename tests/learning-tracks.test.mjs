import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tracks,trackLessons,trackProgress} from '../assets/learning-tracks.mjs';
test('five tracks each have two native lessons, with unique valid card IDs and explained quiz options',()=>{
 assert.equal(tracks.length,5);
 assert.deepEqual(tracks.map(t=>trackProgress(t.id,{}).items.length),[2,2,2,2,2]);
 assert.equal(new Set(trackLessons.map(l=>l.id)).size,10);
 assert.equal(new Set(trackLessons.flatMap(l=>l.ideas.map(i=>i.id))).size,30);
 for(const l of trackLessons){
  assert.ok(l.id.startsWith('track-'));
  assert.equal(l.quiz.length,2);
  for(const q of l.quiz){assert.ok(q.options[q.answer]);assert.ok(q.explanation);}
  if(l.track==='health'||l.track==='history')assert.match(l.sourceURL,/^https:\/\//);
 }
});
test('track progress only counts complete lessons and ignores deleted card progress',()=>{
 const [l]=trackLessons;
 const reads=Object.fromEntries(l.ideas.map(i=>[i.id,{updatedAt:1}]));
 assert.equal(trackProgress(l.track,{reads}).read,1);
 reads[l.ideas[0].id].deleted=true;
 assert.equal(trackProgress(l.track,{reads}).read,0);
});

