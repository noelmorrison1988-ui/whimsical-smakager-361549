import {test} from 'node:test';
import assert from 'node:assert/strict';
import {eras,cleanHabits,changeHabit,renderFocus,renderHabits} from '../assets/track-experience.mjs';
test('history timeline binds original lesson IDs in chronological order',()=>{
 assert.deepEqual(eras.map(x=>x.id),['track-timbuktu','track-election']);
});
test('habit check-ins toggle, preserve past days on pause, and sanitise storage',()=>{
 const date='2026-12-09';
 let plan=cleanHabits({active:['unknown'],checks:{move:[{},date,date]}});
 assert.deepEqual(plan.active,[]);
 assert.deepEqual(plan.checks.move,[date]);
 plan=changeHabit(plan,'sleep','habit-add',date);
 plan=changeHabit(plan,'sleep','habit-check',date);
 assert.equal(plan.checks.sleep[0],date);
 assert.match(renderHabits(plan,date),/Undo today’s check-in/);
 plan=changeHabit(plan,'sleep','habit-remove',date);
 assert.deepEqual(plan.checks.sleep,[date]);
 assert.deepEqual(plan.active,[]);
 assert.match(renderHabits(plan,date),/0\/7|Start this habit/);
});
test('focus view escapes original content and shows actionable navigation',()=>{
 const h=renderFocus({lesson:{id:'abc',title:'<img src=x>',track:'daily',ideas:[{title:'A <b>x</b>',text:'text',action:'act',id:'idea-1'}]},position:0,total:2,previous:false,next:true});
 assert.match(h,/&lt;img src=x&gt;/);
 assert.match(h,/data-action="focus-next"/);
 assert.doesNotMatch(h,/data-action="focus-prev"/);
});
