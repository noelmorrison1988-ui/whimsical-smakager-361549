import test from 'node:test';
import assert from 'node:assert/strict';
import {dueIdeas,scheduleReview,emptyState,mergeState,validateState} from '../assets/core.mjs';

test('reviews include new and overdue saves, exclude future cards and deduplicate',()=>{
 const reviews={old:{due:'2026-11-30'},today:{due:'2026-12-02'},later:{due:'2026-12-03'}};
 assert.deepEqual(dueIdeas(['later','old','new','today','new'],reviews,'2026-12-02'),['new','old','today']);
 assert.deepEqual(dueIdeas([],reviews,'2026-12-02'),[]);
});
test('ratings schedule calendar days across year boundaries and cap growth',()=>{
 assert.equal(scheduleReview({},'again','2026-12-31').due,'2027-01-01');
 assert.equal(scheduleReview({},'good','2026-12-31').due,'2027-01-03');
 const easy=scheduleReview({},'easy','2026-12-31');
 assert.equal(easy.due,'2027-01-07');
 assert.equal(scheduleReview(easy,'good','2027-01-07').interval,14);
 assert.equal(scheduleReview({interval:30,count:5},'easy','2026-12-02').interval,60);
 assert.equal(scheduleReview(easy,'again','2026-12-02').interval,1);
 assert.throws(()=>scheduleReview({},'invalid'));
});
test('review schedules survive backup validation and concurrent device merging',()=>{
 const a=emptyState(),b=emptyState();
 a.reviews.first={...scheduleReview({},'good'),updatedAt:100};
 b.reviews.first={...scheduleReview({},'again'),updatedAt:200};
 b.reviews.second={...scheduleReview({},'easy'),updatedAt:200};
 const state=validateState(mergeState(a,b));
 assert.equal(state.reviews.first.interval,1);
 assert.equal(state.reviews.second.interval,7);
 assert.deepEqual(mergeState(a,b),mergeState(b,a));
});
